import { createContext, useContext, useEffect, useState } from 'react';
import API from '../services/api';

const WorkspacePlanContext = createContext(null);
const legacy = { name: 'Club', features: ['automations', 'coaching', 'reporting', 'payroll'] };
const requirements = {
    '/workout-plans': { feature: 'coaching', plan: 'Coach' },
    '/diet-plans': { feature: 'coaching', plan: 'Coach' },
    '/body-assessments': { feature: 'coaching', plan: 'Coach' },
    '/reports': { feature: 'reporting', plan: 'Club' },
    '/analytics': { feature: 'reporting', plan: 'Club' },
    '/payroll': { feature: 'payroll', plan: 'Club' },
};

export function requiredPlan(path) {
    return requirements[path.replace(/\/$/, '')];
}

export function WorkspacePlanProvider({ children }) {
    const [plan, setPlan] = useState(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        async function refresh() {
            try {
                const { data } = await API.get('/workspace-plan', { signal: controller.signal });
                setPlan(data);
                setFailed(false);
            } catch {
                if (!controller.signal.aborted) {
                    if (import.meta.env.VITE_TENANT_MODE === 'true') setFailed(true);
                    else setPlan(legacy);
                }
            }
        }
        void refresh();
        window.addEventListener('focus', refresh);
        const timer = window.setInterval(refresh, 30000);
        return () => {
            window.removeEventListener('focus', refresh);
            window.clearInterval(timer);
            controller.abort();
        };
    }, []);

    return <WorkspacePlanContext.Provider value={{
        plan, failed, featureEnabled: feature => Boolean(plan?.features.includes(feature)),
    }}>{children}</WorkspacePlanContext.Provider>;
}

export const useWorkspacePlan = () => useContext(WorkspacePlanContext);
