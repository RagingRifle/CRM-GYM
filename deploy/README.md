# Isolated customer workspaces

Use the [branch rental owner portal](owner/README.md) for new customer deployments. The commands below are for manually managed workspaces created before the owner portal.

Each paying gym gets its own Compose project, API, web container, PostgreSQL instance and volume. Only the web port is published on loopback. Use the same images for multiple workspaces and give each workspace a unique ID, port, database passwords and JWT signing key.

## Provision a workspace

From the repository root, create `deploy/tenants/ironworks/.env` from `deploy/tenant.env.example`. Generate three distinct secrets with `openssl rand -hex 32`, one per password or signing key. Use a lower-case ID with letters, digits and hyphens. Set `TENANT_ORIGIN` to the exact browser origin, such as `https://ironworks.example.com` on the VPS or `http://localhost:8101` locally.

```sh
tenant() {
  docker compose --env-file deploy/tenants/ironworks/.env -f deploy/tenant.compose.yml "$@"
}

tenant build
tenant up -d --wait db
tenant run --rm -T api node node_modules/prisma/build/index.js migrate deploy
tenant run --rm -T api node scripts/bootstrapTenant.js < /path/to/admin-setup.json
tenant up -d --wait
```

Supply `gymName`, `adminName`, `email` and `password` in the JSON file. Use a private temporary file and remove it after setup. Repeat provisioning with the same email to leave that admin's password and status as they are. The customer signs in through **Gym CRM Admin** at `/control-room`.

Apply this migration sequence to empty customer databases. An existing database created through `db push` needs a separate schema comparison and baseline before adopting the migration history.

## VPS routing and workspace access

Point the customer subdomain at the VPS and route it through a host reverse proxy that sets the forwarded client address and serves HTTPS. For Caddy, a site block for `ironworks.example.com` can use `reverse_proxy 127.0.0.1:8101`. Use a different loopback port for each customer and keep PostgreSQL internal.

- To pause a customer, run `tenant stop web api`. This also stops scheduled jobs. The PostgreSQL volume retains their data.
- Before resuming with fresh sessions, change only `TENANT_JWT_SECRET` in that customer's environment file, then run `tenant up -d --wait`. Leave their PostgreSQL passwords as they are.
- Give each customer dedicated Cloudinary credentials when enabling uploads. Configure SMTP to exercise email verification and notifications. Store backups off the VPS and test restoring a single customer's database before onboarding a paid customer.

