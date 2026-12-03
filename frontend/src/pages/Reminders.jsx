import { useEffect, useState } from 'react';
import { Bell, RefreshCw, Send } from 'lucide-react';
import API from '../services/api';
import { useWorkspacePlan } from '../context/WorkspacePlanContext';

const endpoint = '/communication-automations';
const timing = {
    membership_expiring: 'Days before membership expiry',
    balance_overdue: 'Days after membership expiry',
    inactive_member: 'Days since last check-in',
    new_lead: 'Days after a lead is added',
};
const emptyMessage = { audience: 'members', subject: '', body: '', recipientId: '' };

export default function Reminders() {
    const { plan, featureEnabled } = useWorkspacePlan();
    const [data, setData] = useState(null);
    const [message, setMessage] = useState(emptyMessage);
    const [search, setSearch] = useState('');
    const [recipients, setRecipients] = useState([]);
    const [single, setSingle] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    async function refresh() {
        try {
            const response = await API.get(endpoint + '/settings');
            setData(response.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Could not load reminders.');
        }
    }

    useEffect(() => { void refresh(); }, []);
    const audience = message.audience;
    useEffect(() => {
        if (!single) return;
        const controller = new AbortController();
        const timer = setTimeout(async () => {
            try {
                const { data: matches } = await API.get(endpoint + '/recipients', {
                    params: { audience, search }, signal: controller.signal,
                });
                setRecipients(matches);
            } catch {
                if (!controller.signal.aborted) setError('Could not load recipients.');
            }
        }, 200);
        return () => { clearTimeout(timer); controller.abort(); };
    }, [single, audience, search]);

    async function send(event) {
        event.preventDefault();
        if (single && !message.recipientId) return;
        setBusy(true);
        setError('');
        setNotice('');
        try {
            const { data: result } = await API.post(endpoint + '/send', {
                audience, subject: message.subject, body: message.body,
                ...(single && { recipientId: message.recipientId }),
            });
            setNotice(`Delivered to ${result.count} ${result.count === 1 ? 'inbox' : 'inboxes'}.`);
            setMessage(current => ({ ...current, subject: '', body: '' }));
            await refresh();
        } catch (err) {
            setError(err.response?.data?.message || 'Could not send the reminder.');
        } finally {
            setBusy(false);
        }
    }

    async function saveRule(rule) {
        setError('');
        try {
            const { data: saved } = await API.put(endpoint + '/rules/' + rule.trigger, rule);
            setData(current => ({ ...current, rules: current.rules.map(item => item.trigger === saved.trigger ? saved : item) }));
            setNotice(`${saved.name} saved.`);
            return true;
        } catch (err) {
            setError(err.response?.data?.message || 'Could not save the rule.');
            return false;
        }
    }

    function resetRecipient() {
        setRecipients([]);
        setSearch('');
        setMessage(current => ({ ...current, recipientId: '' }));
    }

    return <div className="fade-in">
        <header className="page-header">
            <div className="page-header-left"><h2>Reminders</h2><p>Send messages to member and staff inboxes and manage automatic reminders.</p></div>
            <button type="button" className="btn btn-secondary" onClick={refresh}><RefreshCw size={16} /> Refresh</button>
        </header>
        {error && <p className="reminder-error" role="alert">{error}</p>}
        {notice && <p className="reminder-notice" role="status">{notice}</p>}
        <div className="reminders-grid">
            <form className="reminder-card" onSubmit={send}>
                <h3><Send size={18} /> Send a reminder</h3>
                <div className="reminder-form-row">
                    <label>Send to<select value={audience} onChange={event => {
                        resetRecipient();
                        setMessage(current => ({ ...current, audience: event.target.value }));
                    }}><option value="members">Members</option><option value="staff">Staff</option></select></label>
                    <label>Recipients<select value={single ? 'one' : 'all'} onChange={event => {
                        resetRecipient();
                        setSingle(event.target.value === 'one');
                    }}><option value="all">All active {audience}</option><option value="one">One person</option></select></label>
                </div>
                {single && <>
                    <label>Find a recipient<input value={search} onChange={event => {
                        setRecipients([]);
                        setSearch(event.target.value);
                        setMessage(current => ({ ...current, recipientId: '' }));
                    }} placeholder="Search by name" /></label>
                    <label>Recipient<select required value={message.recipientId} onChange={event => setMessage({ ...message, recipientId: event.target.value })}>
                        <option value="">Select a recipient</option>
                        {recipients.map(person => <option key={person.id} value={person.id}>{person.name}</option>)}
                    </select></label>
                </>}
                <label>Title<input required maxLength={200} value={message.subject} onChange={event => setMessage({ ...message, subject: event.target.value })} /></label>
                <label>Message<textarea required maxLength={2000} rows={5} value={message.body} onChange={event => setMessage({ ...message, body: event.target.value })} /></label>
                <button type="submit" className="btn btn-primary" disabled={busy || (single && !message.recipientId)}>{busy ? 'Sending…' : 'Send to inbox'}</button>
            </form>
            <section className="reminder-card">
                <h3><Bell size={18} /> Automatic reminders</h3>
                {plan && !featureEnabled('automations') ? <p>Upgrade to Coach to schedule automatic member reminders and lead follow-ups.</p> : <>
                    {data ? data.rules.map(rule => <ReminderRule key={rule.id} rule={rule} editable={data.canManageRules} onSave={saveRule} />) : !error && <p>Loading rules…</p>}
                    {data?.canManageRules === false && <p>Shared rules are managed by a gym-wide admin.</p>}
                </>}
            </section>
        </div>
        <section className="reminder-card reminder-history">
            <h3>Delivery history</h3>
            {data?.recentMessages.length === 0 && <p>Sent reminders will appear here.</p>}
            {data?.recentMessages.map(item => <details key={item.id}>
                <summary><strong>{item.subject}</strong><span>{item.recipient} · {new Date(item.sentAt || item.createdAt).toLocaleString()}</span></summary>
                <p>{item.body}</p>
            </details>)}
        </section>
    </div>;
}

function ReminderRule({ rule, editable, onSave }) {
    const [draft, setDraft] = useState(rule);
    const [saving, setSaving] = useState(false);
    const set = (name, value) => setDraft(current => ({ ...current, [name]: value }));
    return <details>
        <summary><strong>{rule.name}</strong><span className={rule.enabled ? 'reminder-active' : ''}>{rule.enabled ? 'Active' : 'Paused'}</span></summary>
        <form className="reminder-rule" onSubmit={async event => {
            event.preventDefault();
            setSaving(true);
            await onSave({ ...draft, days: Number(draft.days) });
            setSaving(false);
        }}>
            <p>{rule.trigger === 'new_lead' ? 'Delivered to staff in the lead’s branch.' : 'Delivered to the member’s inbox.'}</p>
            <label className="reminder-toggle"><input type="checkbox" disabled={!editable} checked={draft.enabled} onChange={event => set('enabled', event.target.checked)} /> Enable rule</label>
            <label>{timing[rule.trigger]}<input type="number" required min="0" max="365" disabled={!editable} value={draft.days} onChange={event => set('days', event.target.value)} /></label>
            <label>Title<input required maxLength={200} disabled={!editable} value={draft.subject} onChange={event => set('subject', event.target.value)} /></label>
            <label>Message<textarea required rows={4} maxLength={2000} disabled={!editable} value={draft.message} onChange={event => set('message', event.target.value)} /></label>
            <small>Use {'{{name}}'} or {'{{gymName}}'} to personalize the message.</small>
            {editable && <button className="btn btn-secondary" disabled={saving}>{saving ? 'Saving…' : 'Save rule'}</button>}
        </form>
    </details>;
}
