const { randomBytes } = require('node:crypto');
const { spawn } = require('node:child_process');
const { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { legacyTier } = require('../config/subscriptionTiers');

const newSecret = () => randomBytes(32).toString('hex');
const today = () => new Date().toISOString().slice(0, 10);

function createWorkspaces({ root, stateDir, customerDomain, customerProtocol, customerPort, firstPort }) {
    mkdirSync(stateDir, { recursive: true, mode: 0o700 });
    const registryPath = join(stateDir, 'workspaces.json');
    const rows = existsSync(registryPath) ? JSON.parse(readFileSync(registryPath, 'utf8')) : [];
    const running = new Set();
    const composeEnvironment = Object.fromEntries(Object.entries(process.env).filter(([key]) =>
        !/^(OWNER_|CUSTOMER_|TENANT_|COMPOSE_|CLOUDINARY_|SMTP_|RAZORPAY_|WA_|FROM_)/i.test(key)));
    const envPath = row => join(stateDir, row.slug, '.env');
    const url = row => `${customerProtocol}://${row.slug}.${customerDomain}${customerPort ? ':' + customerPort : ''}`;

    function writePrivate(path, content) {
        const temporary = path + '.tmp';
        writeFileSync(temporary, content, { mode: 0o600 });
        renameSync(temporary, path);
    }

    const save = () => writePrivate(registryPath, JSON.stringify(rows, null, 2) + '\n');
    const isEntitled = row => row.access === 'active' && row.paidThrough >= today();
    const isAvailable = row => isEntitled(row) && row.stage === 'ready' && row.deployed;
    const status = row => {
        if (row.access !== 'active') return row.access;
        if (!isEntitled(row)) return 'expired';
        return row.stage === 'ready' && row.deployed ? 'active' : row.stage;
    };
    const publicRow = row => ({
        slug: row.slug, branchName: row.branchName, adminName: row.adminName, username: row.username,
        tier: row.tier || legacyTier,
        paidThrough: row.paidThrough, status: status(row), stage: row.stage, access: row.access,
        url: url(row) + '/control-room', error: row.error, payments: row.payments,
    });

    function writeEnv(row, rotate = false) {
        const file = envPath(row);
        mkdirSync(join(stateDir, row.slug), { recursive: true, mode: 0o700 });
        if (!existsSync(file)) {
            writePrivate(file, [
                'TENANT_GYM_ID=' + row.slug,
                'TENANT_BRANCH_ID=' + row.slug,
                'TENANT_WEB_PORT=' + row.port,
                'TENANT_ORIGIN=' + url(row),
                'TENANT_PLAN=' + (row.tier || legacyTier),
                'TENANT_DB_PASSWORD=' + newSecret(),
                'TENANT_DB_ADMIN_PASSWORD=' + newSecret(),
                'TENANT_JWT_SECRET=' + newSecret(),
                '',
            ].join('\n'));
        } else {
            const previous = readFileSync(file, 'utf8');
            const plan = 'TENANT_PLAN=' + (row.tier || legacyTier);
            let updated = /^TENANT_PLAN=/m.test(previous)
                ? previous.replace(/^TENANT_PLAN=.*$/m, plan)
                : previous.trimEnd() + '\n' + plan + '\n';
            if (rotate) updated = updated.replace(/^TENANT_JWT_SECRET=.*$/m, 'TENANT_JWT_SECRET=' + newSecret());
            if (previous !== updated) writePrivate(file, updated);
        }
    }

    function compose(row, step, args, input) {
        return new Promise((resolve, reject) => {
            const child = spawn('docker', ['compose', '-p', 'gymcrm-rental-' + row.slug, '--env-file', envPath(row), '-f', 'deploy/tenant.compose.yml', ...args], {
                cwd: root, env: composeEnvironment, stdio: ['pipe', 'ignore', 'ignore'], windowsHide: true,
                timeout: 180000,
            });
            child.stdin.on('error', () => {});
            child.on('error', () => reject(new Error(`${step} could not start. Check that Docker is available.`)));
            child.on('close', code => code === 0 ? resolve() : reject(new Error(`${step} failed. Check the workspace containers and retry.`)));
            child.stdin.end(input);
        });
    }

    async function reconcile(row) {
        running.add(row.slug);
        row.stage = 'working';
        row.error = null;
        save();
        try {
            if (isEntitled(row)) {
                writeEnv(row, !row.deployed || Boolean(row.pendingAdmin));
                if (row.pendingAdmin) {
                    await compose(row, 'Database startup', ['up', '-d', '--wait', 'db']);
                    await compose(row, 'Schema migration', ['run', '--rm', '-T', 'api', 'node', 'node_modules/prisma/build/index.js', 'migrate', 'deploy']);
                    await compose(row, 'Admin setup', ['run', '--rm', '-T', 'api', 'node', 'scripts/bootstrapTenant.js'], JSON.stringify({
                        gymName: row.branchName, adminName: row.adminName, username: row.username,
                        passwordHash: row.pendingAdmin, replaceCredentials: true,
                    }));
                }
                await compose(row, 'Workspace startup', ['up', '-d', '--wait', '--no-build']);
                row.pendingAdmin = null;
                row.deployed = true;
            } else {
                if (existsSync(envPath(row))) await compose(row, 'Workspace shutdown', ['stop', 'web', 'api']);
                row.deployed = false;
            }
            row.stage = 'ready';
        } catch (error) {
            row.stage = 'failed';
            row.error = error.message;
        } finally {
            running.delete(row.slug);
            save();
        }
    }

    function tick() {
        for (const row of rows) {
            if (running.has(row.slug) || row.stage === 'failed') continue;
            if (row.stage !== 'ready' || isEntitled(row) !== row.deployed) {
                void reconcile(row).catch(error => console.error('Workspace state could not be saved:', error.message));
            }
        }
    }

    function add(details, passwordHash) {
        if (rows.some(row => row.slug === details.slug)) return null;
        const port = Math.max(firstPort - 1, ...rows.map(row => row.port)) + 1;
        if (port > 65535) throw new Error('Workspace port range is exhausted.');
        const row = {
            ...details, port, stage: 'queued', access: 'active', deployed: false,
            pendingAdmin: passwordHash, error: null, payments: [],
        };
        rows.push(row);
        save();
        return row;
    }

    return { rows, publicRow, save, tick, add, isAvailable, running };
}

module.exports = { createWorkspaces, today };
