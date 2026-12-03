const element = id => document.getElementById(id);
const login = element('login');
const dashboard = element('dashboard');
const listing = element('workspaces');
const notice = element('notice');
const dialog = element('workspace-dialog');
const workspaceForm = element('workspace-form');
const handoff = element('handoff');
const handoffText = element('handoff-text');
const statusLabels = { active: 'Active', paused: 'Paused', expired: 'Expired', revoked: 'Revoked', queued: 'Queued', working: 'Updating', failed: 'Needs attention' };
const formatAmount = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
let signedIn = false;
let lastRows = '';
let editing = null;
let currentMode;
let plans = [];
let lastRequests = '';

const tierInput = workspaceForm.elements.tier;
const planName = id => plans.find(plan => plan.id === id)?.name || id;

function describeTier() {
    element('tier-description').textContent = plans.find(plan => plan.id === tierInput.value)?.description || '';
}

function renderPlans() {
    const placeholder = createNode('option', 'Choose a plan');
    placeholder.value = '';
    tierInput.replaceChildren(placeholder, ...plans.map(plan => {
        const option = createNode('option', plan.name);
        option.value = plan.id;
        return option;
    }));
}

async function api(path, method = 'GET', body) {
    const response = await fetch('/api/' + path, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
    });
    const result = await response.json();
    if (!response.ok) throw Object.assign(new Error(result.message), { status: response.status });
    return result;
}

function resetHandoff() {
    handoff.hidden = true;
    handoffText.value = '';
}

function showSession(value) {
    signedIn = value;
    login.hidden = value;
    dashboard.hidden = !value;
    element('logout').hidden = !value;
    if (!value) {
        if (dialog.open) dialog.close();
        resetHandoff();
        lastRows = '';
    }
}

function createNode(tag, content, className) {
    const node = document.createElement(tag);
    if (content) node.textContent = content;
    if (className) node.className = className;
    return node;
}

function button(label, onClick, disabled = false, extraClass = '') {
    const node = createNode('button', label, 'secondary ' + extraClass);
    node.type = 'button';
    node.disabled = disabled;
    node.addEventListener('click', onClick);
    return node;
}

async function changeAccess(row, action) {
    if (action === 'revoke' && !confirm(`Revoke access to ${row.branchName}? The data will be kept.`)) return;
    try {
        await api(`workspaces/${row.slug}/${action}`, 'POST');
        notice.textContent = action === 'retry' ? 'Workspace update queued.' : 'Workspace access updated.';
        await refresh();
    } catch (error) {
        notice.textContent = error.message;
    }
}

function rowView(row) {
    const panel = createNode('article', '', 'workspace');
    panel.dataset.status = row.status;
    const summary = createNode('div');
    const link = createNode('a', new URL(row.url).host);
    link.href = row.url;
    link.target = '_blank';
    link.rel = 'noopener';
    summary.append(createNode('h2', row.branchName), link,
        createNode('p', `${planName(row.tier)} plan · ${row.adminName} · ${row.username} · Paid through ${row.paidThrough}`, 'metadata'));
    if (row.error) summary.append(createNode('p', row.error, 'error'));

    const actions = createNode('div', '', 'actions');
    const busy = ['queued', 'working'].includes(row.stage);
    if (row.access !== 'revoked') {
        actions.append(
            button('Edit login', () => openEditor('credentials', row), busy),
            button('Change plan', () => openEditor('tier', row), busy),
            button('Record payment', () => openEditor('payment', row)),
            row.access === 'paused'
                ? button('Resume', () => changeAccess(row, 'resume'), busy)
                : button('Pause', () => changeAccess(row, 'pause'), busy),
            button('Revoke', () => changeAccess(row, 'revoke'), busy, 'danger'),
        );
    }
    if (row.stage === 'failed') actions.append(button('Retry', () => changeAccess(row, 'retry')));
    panel.append(summary, createNode('span', statusLabels[row.status], 'status'), actions);
    if (row.payments.length) {
        const details = createNode('details');
        const payments = createNode('ul');
        for (const payment of [...row.payments].reverse()) {
            payments.append(createNode('li', `${formatAmount.format(payment.amount)} · ${payment.reference} · Through ${payment.paidThrough}`));
        }
        details.append(createNode('summary', 'Payment history'), payments);
        panel.append(details);
    }
    return panel;
}

async function refresh() {
    try {
        const rows = await api('workspaces');
        if (!plans.length) {
            plans = await api('tiers');
            renderPlans();
        }
        showSession(true);
        const requests = await api('demo-requests');
        const requestFingerprint = JSON.stringify(requests);
        if (requestFingerprint !== lastRequests) {
            lastRequests = requestFingerprint;
            element('demo-requests').replaceChildren(...(requests.length ? requests.map(request => {
                const item = createNode('div', '', 'inquiry');
                item.append(createNode('strong', request.gym), createNode('p', `${planName(request.tier)} · ${new Date(request.createdAt).toLocaleDateString()}`, 'metadata'));
                const reply = createNode('a', request.email);
                reply.href = 'mailto:' + encodeURIComponent(request.email).replace('%40', '@');
                item.append(reply);
                return item;
            }) : [createNode('p', 'Demo requests from the website will appear here.', 'metadata')]));
        }
        const fingerprint = JSON.stringify(rows);
        if (fingerprint === lastRows) return;
        lastRows = fingerprint;
        listing.replaceChildren(...(rows.length ? rows.map(rowView) : [createNode('p', 'No branch rentals yet.', 'empty')]));
    } catch (error) {
        if (error.status === 401) showSession(false);
        else element(signedIn ? 'notice' : 'login-error').textContent = error.message;
    }
}

function toggleFields(id, enabled) {
    const group = element(id);
    group.hidden = !enabled;
    for (const input of group.querySelectorAll('input, select')) input.disabled = !enabled;
}

function openEditor(mode, row = null) {
    currentMode = mode;
    editing = row;
    workspaceForm.reset();
    element('dialog-error').textContent = '';
    const title = { create: 'Create branch rental', credentials: 'Edit admin login', payment: 'Record payment', tier: 'Change subscription plan' }[mode];
    element('dialog-title').textContent = title;
    element('save-workspace').textContent = mode === 'credentials' ? 'Save login' : title;
    toggleFields('workspace-fields', mode === 'create');
    toggleFields('credential-fields', mode === 'create' || mode === 'credentials');
    toggleFields('payment-fields', mode === 'payment');
    toggleFields('rental-date', mode === 'create' || mode === 'payment');
    toggleFields('tier-field', mode === 'create' || mode === 'tier');
    tierInput.value = mode === 'tier' ? row.tier : '';
    describeTier();
    if (row) {
        workspaceForm.elements.adminName.value = row.adminName;
        workspaceForm.elements.username.value = row.username;
    }
    const utcToday = new Date().toISOString().slice(0, 10);
    workspaceForm.elements.paidThrough.min = row?.paidThrough > utcToday ? row.paidThrough : utcToday;
    if (mode === 'payment') workspaceForm.elements.paidThrough.value = workspaceForm.elements.paidThrough.min;
    dialog.showModal();
}

element('login-form').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    element('login-error').textContent = '';
    try {
        await api('login', 'POST', Object.fromEntries(new FormData(form)));
        form.reset();
        await refresh();
    } catch (error) {
        element('login-error').textContent = error.message;
    } finally {
        submit.disabled = false;
    }
});

element('logout').addEventListener('click', async () => {
    try {
        await api('logout', 'POST');
        showSession(false);
    } catch (error) {
        if (error.status === 401) showSession(false);
        else notice.textContent = error.message;
    }
});
element('new-workspace').addEventListener('click', () => openEditor('create'));
tierInput.addEventListener('change', describeTier);
element('close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => workspaceForm.reset());
element('close-handoff').addEventListener('click', resetHandoff);
element('copy-handoff').addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(handoffText.value);
        notice.textContent = 'Credentials copied.';
    } catch {
        handoffText.select();
        notice.textContent = 'Use your browser’s copy command to copy the selected credentials.';
    }
});
workspaceForm.addEventListener('submit', async event => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(workspaceForm));
    const save = element('save-workspace');
    save.disabled = true;
    element('dialog-error').textContent = '';
    try {
        const endpoint = { credentials: 'credentials', payment: 'payments', tier: 'tier' }[currentMode];
        const path = currentMode === 'create' ? 'workspaces' : `workspaces/${editing.slug}/${endpoint}`;
        const row = await api(path, ['credentials', 'tier'].includes(currentMode) ? 'PUT' : 'POST', form);
        if (['create', 'credentials'].includes(currentMode)) {
            handoffText.value = `Branch: ${row.branchName}\nSign-in link: ${row.url}\nUsername: ${row.username}\nPassword: ${form.password}`;
            handoff.hidden = false;
        }
        notice.textContent = currentMode === 'payment' ? 'Payment recorded.' : 'Workspace update queued.';
        dialog.close();
        await refresh();
    } catch (error) {
        element('dialog-error').textContent = error.message;
    } finally {
        save.disabled = false;
    }
});

showSession(false);
void refresh();
setInterval(() => { if (signedIn) void refresh(); }, 4000);
