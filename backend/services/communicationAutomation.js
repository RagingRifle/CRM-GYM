const prisma = require('../config/prisma');
const { activeAccounts, deliverReminder, staffRoles } = require('./inAppReminders');
const logger = require('../lib/logger');
const { hasFeature } = require('../middleware/workspaceFeatures');

const RULE_DEFAULTS = [
  { trigger: 'membership_expiring', name: 'Membership expiring', days: 2, subject: 'Your Gym CRM membership expires soon', message: 'Hi {{name}}, your membership at {{gymName}} expires in {{days}} day(s), on {{expiryDate}}. Contact your gym to renew.' },
  { trigger: 'balance_overdue', name: 'Outstanding balance', days: 10, subject: 'A membership balance is still due', message: 'Hi {{name}}, our records show an outstanding balance of {{amountDue}} at {{gymName}}. Please contact the gym if you have already paid.' },
  { trigger: 'inactive_member', name: 'Member check-in reminder', days: 2, subject: 'We have not seen you at the gym recently', message: 'Hi {{name}}, it has been {{days}} days since your last check-in at {{gymName}}. We would love to see you back.' },
  { trigger: 'new_lead', name: 'New lead follow-up', days: 0, subject: 'Follow up with a new lead', message: 'Follow up with {{name}} about joining {{gymName}}.' },
];

const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};
const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const render = (template, values) => String(template || '').replace(/\{\{\s*([a-zA-Z]+)\s*\}\}/g, (_, key) => String(values[key] ?? ''));

async function ensureDefaultRules(gymId) {
  for (const rule of RULE_DEFAULTS) {
    await prisma.communicationAutomationRule.upsert({
      where: { gymId_trigger: { gymId, trigger: rule.trigger } },
      create: { gymId, ...rule, enabled: false, channel: 'in_app' },
      update: {},
    });
  }
  return prisma.communicationAutomationRule.findMany({ where: { gymId }, orderBy: { createdAt: 'asc' } });
}

async function enqueueRule({ rule, target, kind, dateKey, gymName, currency = 'INR', days, amountDue, expiryDate }) {
  const branchId = target.branchId || null;
  const scope = { gymId: rule.gymId, branchId, ...activeAccounts };
  const recipients = await prisma.user.findMany({
    where: kind === 'member'
      ? { ...scope, memberId: target.id, role: 'member' }
      : { ...scope, role: { in: [...staffRoles, 'h4_admin', 'admin'] } },
    select: { id: true, name: true },
  });
  const values = {
    name: target.name || 'there', gymName, days: String(days ?? rule.days),
    amountDue: new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amountDue || 0),
    expiryDate: expiryDate ? new Date(expiryDate).toLocaleDateString('en-IN') : '',
  };
  await deliverReminder({
    gymId: rule.gymId, branchId, recipients, subject: render(rule.subject, values), body: render(rule.message, values),
    dedupeKey: [rule.id, kind, target.id, dateKey, 'in_app'].join(':'), ruleId: rule.id,
    memberId: kind === 'member' ? target.id : undefined, leadId: kind === 'lead' ? target.id : undefined,
  });
}

async function scanGymRules(gymId, gymName, currency) {
  const rules = await ensureDefaultRules(gymId);
  const today = startOfDay(new Date());
  for (const rule of rules.filter((item) => item.enabled && item.channel === 'in_app')) {
    if (rule.trigger === 'membership_expiring') {
      const day = addDays(today, rule.days);
      const members = await prisma.member.findMany({ where: { gymId, status: 'Active', expiryDate: { gte: day, lt: addDays(day, 1) } } });
      for (const member of members) await enqueueRule({ rule, target: member, kind: 'member', dateKey: `expiry-${member.expiryDate.toISOString().slice(0, 10)}`, gymName, currency, days: rule.days, expiryDate: member.expiryDate });
    }
    if (rule.trigger === 'balance_overdue') {
      // Membership expiry is the available due-date signal in this project.
      const dueDay = addDays(today, -rule.days);
      const members = await prisma.member.findMany({ where: { gymId, expiryDate: { lt: addDays(dueDay, 1) }, planPrice: { gt: 0 } } });
      for (const member of members) {
        const amountDue = Math.max(0, Number(member.planPrice || 0) - Number(member.paidAmount || 0));
        if (amountDue > 0) await enqueueRule({ rule, target: member, kind: 'member', dateKey: `overdue-${member.expiryDate.toISOString().slice(0, 10)}`, gymName, currency, days: rule.days, amountDue, expiryDate: member.expiryDate });
      }
    }
    if (rule.trigger === 'inactive_member') {
      const members = await prisma.member.findMany({ where: { gymId, status: 'Active', expiryDate: { gt: new Date() } } });
      const cutoff = addDays(today, -rule.days);
      const visits = await prisma.attendance.groupBy({ by: ['memberId'], where: { gymId }, _max: { date: true } });
      const latestVisitByMember = new Map(visits.map((visit) => [visit.memberId, visit._max.date]));
      for (const member of members) {
        const lastVisit = latestVisitByMember.get(member.id) || member.joinDate;
        if (lastVisit && lastVisit < cutoff) await enqueueRule({ rule, target: member, kind: 'member', dateKey: `inactive-${lastVisit.toISOString().slice(0, 10)}`, gymName, currency, days: Math.floor((today - startOfDay(lastVisit)) / 86400000) });
      }
    }
    if (rule.trigger === 'new_lead') {
      const leadDay = addDays(today, -rule.days);
      const leads = await prisma.lead.findMany({ where: { gymId, status: { notIn: ['Converted', 'Lost'] }, createdAt: { lt: addDays(leadDay, 1) } } });
      for (const lead of leads) await enqueueRule({ rule, target: lead, kind: 'lead', dateKey: `lead-${lead.createdAt.toISOString()}`, gymName, currency, days: rule.days });
    }
  }
}

async function scanEnabledRules() {
  if (!hasFeature('automations')) return;
  const gyms = await prisma.gym.findMany({ where: { status: 'Active' }, select: { id: true, name: true, settings: { select: { currency: true } } } });
  for (const gym of gyms) {
    try { await scanGymRules(gym.id, gym.name, gym.settings?.currency || 'INR'); }
    catch (error) { logger.error({ err: error, gymId: gym.id }, 'Communication rule scan failed'); }
  }
}

module.exports = { RULE_DEFAULTS, runCommunicationJobs: scanEnabledRules, ensureDefaultRules };
