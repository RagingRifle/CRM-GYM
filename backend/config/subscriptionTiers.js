const tiers = {
    core: {
        id: 'core', name: 'Core', description: 'Run the front desk and keep daily operations in order.',
        highlights: ['Member records and memberships', 'Check-ins, classes, and payments', 'Staff accounts and manual in-app reminders'],
        features: [],
    },
    coach: {
        id: 'coach', name: 'Coach', description: 'Give your coaching team tools to keep members on track.',
        inherits: 'Core',
        highlights: ['Automatic membership and balance reminders', 'Workout and nutrition plans', 'Body assessments and progress tracking'],
        features: ['automations', 'coaching'],
    },
    club: {
        id: 'club', name: 'Club', description: 'Manage the numbers behind a growing gym.',
        inherits: 'Coach',
        highlights: ['Retention analytics and financial reports', 'Payroll management', 'Member CSV exports'],
        features: ['automations', 'coaching', 'reporting', 'payroll'],
    },
};

const legacyTier = 'club';

module.exports = { tiers, legacyTier };
