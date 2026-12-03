# Branch rental owner portal

The owner portal manages rental access and branch-admin credentials. Each customer signs in on their own subdomain with a username and password. Their workspace has one branch and its own web app, API, PostgreSQL container, private network, and database volume.

## Start the owner portal

From the repository root, build the reusable customer images and install the owner service's Node dependencies.

```sh
docker build -t gymcrm-api:tenant backend
docker build -t gymcrm-web:tenant frontend
cd backend
npm ci --legacy-peer-deps
cd ..
```

Copy `deploy/owner/.env.example` to `deploy/owner/.env`. Put a bcrypt password hash in `OWNER_PASSWORD_HASH` and a random value of at least 32 characters in `OWNER_SESSION_SECRET`. From the repository root, the following commands generate those values without putting the password in the shell command history.

```sh
read -rs ownerPassword
printf '%s' "$ownerPassword" | node -e 'const fs = require("node:fs"); console.log(require("./backend/node_modules/bcryptjs").hashSync(fs.readFileSync(0, "utf8"), 12))'
unset ownerPassword
openssl rand -hex 32
```

Run `npm --prefix backend run owner` and open `http://localhost:8190`. Create one rental per paying branch. The portal shows the customer URL and credentials for you to copy and share. It saves a hash while provisioning and clears it from the owner registry once the customer database has the credentials.

Open `http://localhost:8191` for the public landing page. Its demo form sends requests to **Demo requests** in Superadmin. Pick **Core**, **Coach**, or **Club** when you create a rental. Use **Change plan** to update an existing branch. Workspaces created before plan selection retain Club features.

## VPS routing

Run one owner process under a dedicated account with access to Docker Compose. Both listeners bind to loopback. Use an HTTPS reverse proxy in front of them and keep `deploy/owner/.env` and `deploy/owner/state` private to the owner process. Customer containers have separate settings and have no owner credentials or Docker access.

Set `OWNER_ORIGIN=https://owner.example.com`, `CUSTOMER_DOMAIN=gyms.example.com`, and `CUSTOMER_PROTOCOL=https`. Route the owner hostname to port 8190 and customer hostnames such as `ironworks.gyms.example.com` to port 8191. Preserve the original host when proxying. These Caddy site blocks route two explicit hostnames.

```caddyfile
owner.example.com {
    reverse_proxy 127.0.0.1:8190
}

ironworks.gyms.example.com {
    reverse_proxy 127.0.0.1:8191
}
```

To make new customer URLs work without editing the proxy each time, configure wildcard DNS and HTTPS for `*.gyms.example.com`. Expose the HTTPS proxy to customers and keep the customer gateway, individual web ports, APIs, and PostgreSQL off public ports.

The public site uses `CUSTOMER_DOMAIN` as its hostname by default. Point that hostname at port 8191 as well. To use a separate marketing domain, set `LANDING_DOMAIN` to that hostname and proxy it to the same port.

## Rental operations

- **Record payment** stores the reference, amount, and paid-through date. Access expires after that date in UTC. A payment extends the rental without lifting a manual pause.
- **Pause** blocks the customer's URL and stops its web and API services. **Resume** restarts them while the rental is paid and requires a fresh sign-in.
- **Revoke** disables the rental and preserves the database. **Edit login** changes the branch admin credentials and invalidates existing sessions when the change is applied.
- **Retry** repeats a failed operation using the same workspace and volume.
- **Change plan** applies the new features to that branch and preserves its records. For a paused rental, the plan takes effect when it resumes. Plan changes do not record payments or change the paid-through date.

Back up the owner state directory and each customer's PostgreSQL database. Fresh customer databases are migrated automatically. Older workspaces with existing data need a separate migration and branch assignment before being brought under this portal. For customer uploads, SMTP, or Razorpay, configure the workspace's own provider credentials in its private environment file.
