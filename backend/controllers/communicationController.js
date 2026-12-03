const { randomUUID } = require('node:crypto');
const { z } = require('zod');
const prisma = require('../config/prisma');
const { tenantBranchId } = require('../config/tenant');
const { hasFeature } = require('../middleware/workspaceFeatures');
const { RULE_DEFAULTS, ensureDefaultRules } = require('../services/communicationAutomation');
const { activeAccounts, staffRoles, deliverReminder } = require('../services/inAppReminders');

const scopeOf = req => ({ gymId: String(req.user.gymId || ''), ...(req.user.branchId && { branchId: req.user.branchId }) });
const canManageRules = req => !req.user.branchId || Boolean(tenantBranchId);
const audienceSchema = z.enum(['members', 'staff']);
const recipientScope = (req, audience) => ({
  ...scopeOf(req), ...activeAccounts, role: audience === 'members' ? 'member' : { in: staffRoles },
});

async function getSettings(req, res) {
  const scope = scopeOf(req);
  const [rules, recentMessages] = await Promise.all([
    hasFeature('automations') ? ensureDefaultRules(scope.gymId) : [],
    prisma.communicationMessage.findMany({ where: { ...scope, channel: 'in_app' }, orderBy: { createdAt: 'desc' }, take: 30 }),
  ]);
  res.json({
    rules: rules.map(rule => ({ ...rule, enabled: rule.channel === 'in_app' && rule.enabled })),
    recentMessages,
    canManageRules: canManageRules(req),
  });
}

const ruleSchema = z.object({
  enabled: z.boolean(),
  days: z.number().int().min(0).max(365),
  subject: z.string().trim().min(1).max(200),
  message: z.string().trim().min(1).max(2000),
});

async function updateRule(req, res) {
  if (!canManageRules(req)) return res.status(403).json({ message: 'Only gym-wide admins can edit shared rules.' });
  const { gymId } = scopeOf(req);
  const base = RULE_DEFAULTS.find(rule => rule.trigger === req.params.trigger);
  if (!base) return res.status(404).json({ message: 'Reminder rule not found.' });
  const parsed = ruleSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message });
  const changes = { ...parsed.data, channel: 'in_app' };
  const rule = await prisma.communicationAutomationRule.upsert({
    where: { gymId_trigger: { gymId, trigger: base.trigger } },
    create: { gymId, ...base, ...changes },
    update: changes,
  });
  res.json(rule);
}

async function getRecipients(req, res) {
  const audience = audienceSchema.safeParse(req.query.audience);
  if (!audience.success) return res.status(400).json({ message: 'Choose members or staff.' });
  const search = String(req.query.search || '').trim().slice(0, 100);
  const recipients = await prisma.user.findMany({
    where: { ...recipientScope(req, audience.data), ...(search && { name: { contains: search, mode: 'insensitive' } }) },
    orderBy: [{ name: 'asc' }, { id: 'asc' }],
    take: 50,
    select: { id: true, name: true },
  });
  res.json(recipients);
}

const sendSchema = z.object({
  audience: audienceSchema,
  recipientId: z.string().min(1).max(150).optional(),
  subject: z.string().trim().min(1).max(200),
  body: z.string().trim().min(1).max(2000),
});

async function sendReminder(req, res) {
  const parsed = sendSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message });
  const { audience, recipientId, subject, body } = parsed.data;
  const recipients = await prisma.user.findMany({
    where: { ...recipientScope(req, audience), ...(recipientId && { id: recipientId }) },
    select: { id: true, name: true },
  });
  if (!recipients.length) return res.status(404).json({ message: 'No active recipients match this selection.' });
  const count = await deliverReminder({ ...scopeOf(req), recipients, subject, body, dedupeKey: randomUUID() });
  res.status(201).json({ count });
}

module.exports = { getSettings, updateRule, getRecipients, sendReminder };
