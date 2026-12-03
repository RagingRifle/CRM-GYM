const prisma = require('../config/prisma');

const staffRoles = ['trainer', 'receptionist'];
const activeAccounts = { isActive: true, status: 'Active' };

async function deliverReminder({ gymId, branchId, recipients, subject, body, dedupeKey, ruleId, memberId, leadId }) {
  if (!recipients.length) return 0;

  return prisma.$transaction(async tx => {
    const history = await tx.communicationMessage.createMany({
      data: {
        gymId, branchId, ruleId, memberId, leadId, channel: 'in_app', subject, body, dedupeKey,
        recipient: recipients.length === 1 ? recipients[0].name : `${recipients.length} recipients`,
        status: 'sent', sentAt: new Date(),
      },
      skipDuplicates: true,
    });
    if (!history.count) return 0;
    const delivered = await tx.notification.createMany({
      data: recipients.map(user => ({
        gymId, recipientId: user.id, type: 'reminder', message: `${subject}\n${body}`,
      })),
    });
    return delivered.count;
  });
}

module.exports = { activeAccounts, staffRoles, deliverReminder };
