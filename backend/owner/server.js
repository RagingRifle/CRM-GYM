const http = require('node:http');
const { resolve } = require('node:path');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const express = require('express');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const { createWorkspaces, today } = require('./workspaces');
const { tiers, legacyTier } = require('../config/subscriptionTiers');
const { appendFileSync, existsSync, readFileSync } = require('node:fs');
const { randomUUID } = require('node:crypto');

const root = resolve(__dirname, '../..');
dotenv.config({ path: resolve(root, 'deploy/owner/.env'), quiet: true });
const config = z.object({
    OWNER_ORIGIN: z.url(),
    OWNER_PORT: z.coerce.number().int().min(1024).max(65535).default(8190),
    OWNER_USERNAME: z.string().min(3),
    OWNER_PASSWORD_HASH: z.string().regex(/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/),
    OWNER_SESSION_SECRET: z.string().min(32),
    OWNER_STATE_DIR: z.string().default('deploy/owner/state'),
    CUSTOMER_DOMAIN: z.string().regex(/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/),
    LANDING_DOMAIN: z.string().regex(/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/).optional(),
    CUSTOMER_PROTOCOL: z.enum(['http', 'https']).default('https'),
    CUSTOMER_PUBLIC_PORT: z.coerce.number().int().min(1).max(65535).optional(),
    CUSTOMER_GATEWAY_PORT: z.coerce.number().int().min(1024).max(65535).default(8191),
    FIRST_WORKSPACE_PORT: z.coerce.number().int().min(1024).max(65535).default(8200),
}).safeParse(process.env);

if (!config.success) {
    console.error('Invalid owner configuration:', config.error.issues.map(issue => issue.path.join('.')).join(', '));
    process.exit(1);
}

const settings = config.data;
const landingDomain = settings.LANDING_DOMAIN || settings.CUSTOMER_DOMAIN;
const landingPort = settings.CUSTOMER_PUBLIC_PORT ?? (settings.CUSTOMER_PROTOCOL === 'http' ? settings.CUSTOMER_GATEWAY_PORT : null);
const landingOrigin = `${settings.CUSTOMER_PROTOCOL}://${landingDomain}${landingPort ? ':' + landingPort : ''}`;
const publicPlans = Object.values(tiers);
const inquiryFile = resolve(root, settings.OWNER_STATE_DIR, 'demo-requests.jsonl');
const ownerOrigin = new URL(settings.OWNER_ORIGIN);
const secure = ownerOrigin.protocol === 'https:';
if ((!secure && ownerOrigin.hostname !== 'localhost') || (settings.CUSTOMER_PROTOCOL === 'http' && settings.CUSTOMER_DOMAIN !== 'localhost')
    || ownerOrigin.origin !== settings.OWNER_ORIGIN
    || settings.OWNER_PORT === settings.CUSTOMER_GATEWAY_PORT
    || settings.FIRST_WORKSPACE_PORT <= Math.max(settings.OWNER_PORT, settings.CUSTOMER_GATEWAY_PORT)) {
    throw new Error('Configure distinct loopback ports and use HTTPS for public origins.');
}

const workspaces = createWorkspaces({
    root, stateDir: resolve(root, settings.OWNER_STATE_DIR),
    customerDomain: settings.CUSTOMER_DOMAIN, customerProtocol: settings.CUSTOMER_PROTOCOL,
    customerPort: settings.CUSTOMER_PUBLIC_PORT ?? (settings.CUSTOMER_PROTOCOL === 'http' ? settings.CUSTOMER_GATEWAY_PORT : null),
    firstPort: settings.FIRST_WORKSPACE_PORT,
});
const cookieName = secure ? '__Host-gymcrm-owner' : 'gymcrm-owner';
const cookieOptions = { httpOnly: true, sameSite: 'strict', secure, path: '/' };
const app = express();
app.set('trust proxy', 'loopback');
app.use(helmet({ contentSecurityPolicy: { directives: {
    upgradeInsecureRequests: secure ? [] : null,
    styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
    fontSrc: ["'self'", 'https://fonts.gstatic.com'],
} } }), express.json({ limit: '12kb' }));
app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (req.method !== 'GET' && req.get('Origin') !== settings.OWNER_ORIGIN) {
        return res.status(403).json({ message: 'Request must come from the owner portal.' });
    }
    next();
});

app.post('/api/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, message: { message: 'Too many attempts. Try again later.' } }), async (req, res) => {
    const { username, password } = req.body || {};
    if (typeof password !== 'string' || Buffer.byteLength(password) > 72) {
        return res.status(401).json({ message: 'Invalid owner credentials.' });
    }
    const validPassword = await bcrypt.compare(password, settings.OWNER_PASSWORD_HASH);
    if (username !== settings.OWNER_USERNAME || !validPassword) {
        return res.status(401).json({ message: 'Invalid owner credentials.' });
    }
    const token = jwt.sign({ sub: settings.OWNER_USERNAME }, settings.OWNER_SESSION_SECRET, { audience: 'gymcrm-owner', expiresIn: '8h' });
    res.cookie(cookieName, token, { ...cookieOptions, maxAge: 8 * 60 * 60 * 1000 }).json({ signedIn: true });
});

app.use('/api', (req, res, next) => {
    try {
        const cookie = req.headers.cookie?.split(';').map(value => value.trim()).find(value => value.startsWith(cookieName + '='));
        const token = cookie?.slice(cookieName.length + 1);
        const claims = jwt.verify(token, settings.OWNER_SESSION_SECRET, { audience: 'gymcrm-owner', algorithms: ['HS256'] });
        if (claims.sub !== settings.OWNER_USERNAME) throw new Error('Unknown owner');
    } catch {
        return res.status(401).json({ message: 'Sign in to continue.' });
    }
    next();
});

const credentials = z.object({
    adminName: z.string().trim().min(1).max(120),
    username: z.string().trim().toLowerCase().regex(/^[a-z0-9][a-z0-9._-]{2,39}$/, 'Use 3–40 letters, numbers, dots, underscores or hyphens for the username.'),
    password: z.string().min(12, 'Use a password with at least 12 characters.').refine(password => Buffer.byteLength(password) <= 72, 'Use a shorter password.'),
});
const rentalDate = z.iso.date().refine(date => date >= today(), 'Choose today or a later paid-through date.');
const tier = z.enum(Object.keys(tiers), 'Choose a subscription plan.');
const newWorkspace = credentials.extend({
    branchName: z.string().trim().min(1).max(160),
    slug: z.string().trim().toLowerCase().regex(/^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/, 'Use up to 40 lowercase letters, numbers and hyphens for the subdomain.'),
    paidThrough: rentalDate,
    tier,
});
const paymentDetails = z.object({
    reference: z.string().trim().min(1).max(120),
    amount: z.string().regex(/^\d{1,9}(?:\.\d{1,2})?$/).refine(amount => Number(amount) > 0, 'Enter a positive amount.'),
    paidThrough: rentalDate,
});
const invalid = (res, result) => res.status(400).json({ message: result.error.issues[0].message });
const findWorkspace = req => workspaces.rows.find(row => row.slug === req.params.slug);
const unavailable = res => res.status(404).json({ message: 'Workspace not found.' });
const busy = res => res.status(409).json({ message: 'Wait for the current workspace operation to finish.' });
const queue = row => { row.stage = 'queued'; row.error = null; workspaces.save(); workspaces.tick(); };

app.post('/api/logout', (_req, res) => res.clearCookie(cookieName, cookieOptions).json({ signedIn: false }));
app.get('/api/workspaces', (_req, res) => res.json(workspaces.rows.map(workspaces.publicRow)));
app.get('/api/tiers', (_req, res) => res.json(publicPlans));
app.get('/api/demo-requests', (_req, res) => {
    const inquiries = existsSync(inquiryFile) ? readFileSync(inquiryFile, 'utf8').trim().split('\n').filter(Boolean).map(line => JSON.parse(line)) : [];
    res.json(inquiries.slice(-50).reverse());
});
app.post('/api/workspaces', async (req, res) => {
    const result = newWorkspace.safeParse(req.body);
    if (!result.success) return invalid(res, result);
    const { password, ...details } = result.data;
    const row = workspaces.add(details, await bcrypt.hash(password, 12));
    if (!row) return res.status(409).json({ message: 'This subdomain already belongs to a workspace.' });
    workspaces.tick();
    res.status(202).json(workspaces.publicRow(row));
});
app.put('/api/workspaces/:slug/credentials', async (req, res) => {
    const row = findWorkspace(req);
    if (!row) return unavailable(res);
    if (row.access === 'revoked') return res.status(409).json({ message: 'This workspace has been revoked.' });
    if (workspaces.running.has(row.slug)) return busy(res);
    const result = credentials.safeParse(req.body);
    if (!result.success) return invalid(res, result);
    const { adminName, username, password } = result.data;
    const hash = await bcrypt.hash(password, 12);
    if (workspaces.running.has(row.slug)) return busy(res);
    if (row.access === 'revoked') return res.status(409).json({ message: 'This workspace has been revoked.' });
    Object.assign(row, { adminName, username, pendingAdmin: hash });
    queue(row);
    res.status(202).json(workspaces.publicRow(row));
});
app.put('/api/workspaces/:slug/tier', (req, res) => {
    const row = findWorkspace(req);
    if (!row) return unavailable(res);
    if (row.access === 'revoked') return res.status(409).json({ message: 'This workspace has been revoked.' });
    if (workspaces.running.has(row.slug)) return busy(res);
    const result = tier.safeParse(req.body?.tier);
    if (!result.success) return invalid(res, result);
    if ((row.tier || legacyTier) !== result.data) {
        row.tier = result.data;
        queue(row);
    }
    res.status(202).json(workspaces.publicRow(row));
});
app.post('/api/workspaces/:slug/payments', (req, res) => {
    const row = findWorkspace(req);
    if (!row) return unavailable(res);
    if (row.access === 'revoked') return res.status(409).json({ message: 'This workspace has been revoked.' });
    const result = paymentDetails.safeParse(req.body);
    if (!result.success) return invalid(res, result);
    if (row.payments.some(payment => payment.reference === result.data.reference)) {
        return res.status(409).json({ message: 'This payment reference is already recorded.' });
    }
    if (result.data.paidThrough < row.paidThrough) {
        return res.status(400).json({ message: 'A payment cannot shorten the existing rental period.' });
    }
    row.payments.push({ ...result.data, recordedAt: new Date().toISOString() });
    row.paidThrough = result.data.paidThrough;
    workspaces.save();
    workspaces.tick();
    res.status(201).json(workspaces.publicRow(row));
});
app.post('/api/workspaces/:slug/:action', (req, res) => {
    const row = findWorkspace(req);
    if (!row) return unavailable(res);
    if (workspaces.running.has(row.slug)) return busy(res);
    const action = req.params.action;
    if (row.access === 'revoked' && action !== 'retry') return res.status(409).json({ message: 'This workspace has been revoked.' });
    if (action === 'pause') row.access = 'paused';
    else if (action === 'resume') {
        if (row.paidThrough < today()) return res.status(409).json({ message: 'Record payment before resuming this workspace.' });
        row.access = 'active';
    } else if (action === 'revoke') row.access = 'revoked';
    else if (action !== 'retry' || row.stage !== 'failed') return unavailable(res);
    queue(row);
    res.status(202).json(workspaces.publicRow(row));
});
app.use('/api', (_req, res) => res.status(404).json({ message: 'Unknown owner action.' }));
app.get('/admin-theme.css', (_req, res) => res.sendFile(resolve(root, 'frontend/public/admin-theme.css')));
app.use(express.static(resolve(__dirname, 'public')));
app.use((error, _req, res, _next) => {
    console.error('Owner request failed:', error.code || error.name);
    res.status(error.status || 500).json({ message: 'The owner portal could not complete this request.' });
});

const site = express();
site.set('trust proxy', 'loopback');
site.use(helmet({ contentSecurityPolicy: { directives: {
    upgradeInsecureRequests: settings.CUSTOMER_PROTOCOL === 'https' ? [] : null,
    styleSrc: ["'self'", 'https://fonts.googleapis.com'],
    fontSrc: ["'self'", 'https://fonts.gstatic.com'],
} } }), express.json({ limit: '4kb' }));
site.get('/plans.json', (_req, res) => res.json(publicPlans));
site.post('/demo-requests', rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, message: { message: 'Please wait a few minutes before trying again.' } }), (req, res) => {
    if (req.get('Origin') !== landingOrigin) return res.status(403).json({ message: 'Submit from the Gym CRM website.' });
    const result = z.object({
        gym: z.string().trim().min(2).max(120),
        email: z.email().trim().toLowerCase().max(200),
        tier,
    }).safeParse(req.body);
    if (!result.success) return invalid(res, result);
    appendFileSync(inquiryFile, JSON.stringify({ id: randomUUID(), ...result.data, createdAt: new Date().toISOString() }) + '\n', { mode: 0o600 });
    res.status(201).json({ message: 'Demo request received.' });
});
site.use(express.static(resolve(__dirname, 'landing')));
site.use((error, _req, res, _next) => {
    console.error('Public site request failed:', error.code || error.name);
    res.status(error.status || 500).json({ message: 'Could not process the request. Try again shortly.' });
});

const gateway = http.createServer((req, res) => {
    const hostname = (req.headers.host || '').split(':')[0].toLowerCase();
    if (hostname === landingDomain) return site(req, res);
    const row = workspaces.rows.find(candidate => hostname === candidate.slug + '.' + settings.CUSTOMER_DOMAIN);
    if (!row || !workspaces.isAvailable(row)) {
        res.writeHead(row ? 503 : 404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
        return res.end(row ? 'Branch access is currently unavailable. Contact your Gym CRM provider.' : 'Unknown workspace.');
    }

    const headers = { ...req.headers, 'x-forwarded-proto': settings.CUSTOMER_PROTOCOL };
    headers['x-forwarded-for'] = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const upstream = http.request({ hostname: '127.0.0.1', port: row.port, method: req.method, path: req.url, headers }, response => {
        res.writeHead(response.statusCode, response.headers);
        response.pipe(res);
    });
    upstream.setTimeout(120000, () => upstream.destroy());
    upstream.on('error', () => {
        if (res.headersSent) return res.destroy();
        res.writeHead(502, { 'Content-Type': 'text/plain; charset=utf-8' }).end('The branch service could not be reached.');
    });
    res.on('close', () => upstream.destroy());
    req.pipe(upstream);
});

app.listen(settings.OWNER_PORT, '127.0.0.1', () => console.log(`Owner portal listening on ${settings.OWNER_PORT}.`));
gateway.listen(settings.CUSTOMER_GATEWAY_PORT, '127.0.0.1', () => console.log(`Customer gateway listening on ${settings.CUSTOMER_GATEWAY_PORT}.`));
workspaces.tick();
setInterval(workspaces.tick, 15000).unref();
