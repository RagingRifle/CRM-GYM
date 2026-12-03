import { useState } from 'react';
import { CalendarDays } from 'lucide-react';

const toDateInput = date => [
    date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0'),
].join('-');

export function recentDashboardDates(days) {
    const end = new Date();
    const start = new Date(end);
    start.setDate(start.getDate() - days + 1);
    return { startDate: toDateInput(start), endDate: toDateInput(end) };
}

export default function DashboardDateRange({ value, onChange }) {
    const [draft, setDraft] = useState(value);
    const today = toDateInput(new Date());
    const changed = draft.startDate !== value.startDate || draft.endDate !== value.endDate;
    const valid = draft.startDate && draft.endDate && draft.startDate <= draft.endDate && draft.endDate <= today;

    return <form className="dashboard-date-range" aria-label="Dashboard date range" onSubmit={event => {
        event.preventDefault();
        if (valid) onChange(draft);
    }}>
        <div className="dashboard-date-title"><CalendarDays size={19} /><div><strong>Reporting period</strong><p>Member status stays current.</p></div></div>
        <div className="dashboard-date-fields">
            <label>From<input type="date" required value={draft.startDate} max={draft.endDate || today} onChange={event => setDraft({ ...draft, startDate: event.target.value })} /></label>
            <label>To<input type="date" required value={draft.endDate} min={draft.startDate} max={today} onChange={event => setDraft({ ...draft, endDate: event.target.value })} /></label>
            <button type="submit" className="btn btn-primary" disabled={!changed || !valid}>Apply</button>
        </div>
        <div className="dashboard-date-presets" role="group" aria-label="Quick date ranges">
            {[7, 30, 90].map(days => {
                const range = recentDashboardDates(days);
                const selected = !changed && range.startDate === value.startDate && range.endDate === value.endDate;
                return <button key={days} type="button" aria-pressed={selected} onClick={() => { setDraft(range); onChange(range); }}>{days} days</button>;
            })}
        </div>
    </form>;
}
