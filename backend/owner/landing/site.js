const dialog = document.getElementById('demo-dialog');
const form = document.getElementById('demo-form');
const success = document.getElementById('demo-success');
const list = document.getElementById('plan-list');
const status = document.getElementById('plans-status');
const demoStatus = document.getElementById('demo-status');
const planSelect = form.elements.tier;
let plans = [];

function node(tag, text, className) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    return element;
}

function openDemo(tier) {
    form.reset();
    form.hidden = false;
    success.hidden = true;
    demoStatus.textContent = '';
    planSelect.value = tier || '';
    dialog.showModal();
    if (!plans.length) void loadPlans();
}

function renderPlan(plan) {
    const card = node('article', '', 'plan-card');
    card.dataset.tier = plan.id;
    const features = node('ul');
    if (plan.inherits) features.append(node('li', `Everything in ${plan.inherits}`));
    features.append(...plan.highlights.map(feature => node('li', feature)));
    const button = node('button', `Ask about ${plan.name}`, 'button button-outline');
    button.type = 'button';
    const arrow = node('span', '↗');
    arrow.setAttribute('aria-hidden', 'true');
    button.append(arrow);
    button.addEventListener('click', () => openDemo(plan.id));
    card.append(node('h3', plan.name), node('p', plan.description), features, button);
    return card;
}

async function loadPlans() {
    try {
        const result = await fetch('/plans.json');
        if (!result.ok) throw new Error();
        plans = await result.json();
        list.replaceChildren(...plans.map(renderPlan));
        const placeholder = node('option', 'Choose a plan');
        placeholder.value = '';
        planSelect.replaceChildren(placeholder, ...plans.map(plan => {
            const option = node('option', plan.name);
            option.value = plan.id;
            return option;
        }));
        status.hidden = true;
        if (dialog.open) demoStatus.textContent = '';
    } catch {
        status.textContent = 'Plans could not load. Refresh to try again.';
        if (dialog.open) demoStatus.textContent = 'Could not load the plans. Close this form and reopen it to try again.';
    }
}

for (const button of document.querySelectorAll('[data-demo]')) button.addEventListener('click', () => openDemo());
document.getElementById('close-demo').addEventListener('click', () => dialog.close());
form.addEventListener('submit', async event => {
    event.preventDefault();
    const submit = form.querySelector('[type=submit]');
    submit.disabled = true;
    demoStatus.textContent = 'Sending your request…';
    try {
        const result = await fetch('/demo-requests', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(Object.fromEntries(new FormData(form))),
        });
        const body = await result.json();
        if (!result.ok) throw new Error(body.message);
        form.reset();
        form.hidden = true;
        success.hidden = false;
        success.focus();
    } catch (error) {
        demoStatus.textContent = error.message || 'Could not submit the request. Try again.';
    } finally {
        submit.disabled = false;
    }
});

void loadPlans();
