const { readFileSync } = require('node:fs');
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { z } = require('zod');
const { tenantGymId, tenantBranchId } = require('../config/tenant');

const inputSchema = z.object({
    gymName: z.string().trim().min(1).max(160),
    adminName: z.string().trim().min(1).max(120),
    email: z.string().trim().toLowerCase().email().optional(),
    username: z.string().trim().toLowerCase().regex(/^[a-z0-9][a-z0-9._-]{2,39}$/).optional(),
    password: z.string().min(12).refine(password => Buffer.byteLength(password) <= 72, 'Password is too long').optional(),
    passwordHash: z.string().regex(/^\$2[aby]\$12\$[./A-Za-z0-9]{53}$/).optional(),
    replaceCredentials: z.boolean().default(false),
});

async function main() {
    const databaseUrl = new URL(process.env.DATABASE_URL);
    if (!tenantGymId || databaseUrl.hostname !== 'db' || databaseUrl.pathname !== '/gymcrm') {
        throw new Error('Run workspace setup from the customer Compose project.');
    }

    const input = inputSchema.safeParse(JSON.parse(readFileSync(0, 'utf8').replace(/^\uFEFF/, '')));
    if (!input.success || (!input.data.password && !input.data.passwordHash)
        || !(tenantBranchId ? input.data.username : input.data.email)) {
        throw new Error('Provide gymName, adminName, login details, and a password between 12 characters and 72 bytes.');
    }

    const { gymName, adminName, username, password, replaceCredentials } = input.data;
    const email = input.data.email || `admin@${tenantGymId}.invalid`;
    const passwordHash = input.data.passwordHash || await bcrypt.hash(password, 12);
    const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl.href }) });
    try {
        await prisma.$transaction(async tx => {
            const otherGym = await tx.gym.findFirst({ where: { id: { not: tenantGymId } }, select: { id: true } });
            if (otherGym) throw new Error('This database already belongs to a different workspace.');

            await tx.gym.upsert({
                where: { id: tenantGymId },
                update: {},
                create: { id: tenantGymId, name: gymName },
            });

            if (tenantBranchId) {
                const otherBranch = await tx.branch.findFirst({ where: { id: { not: tenantBranchId } }, select: { id: true } });
                if (otherBranch) throw new Error('The workspace already contains a different branch.');

                await tx.branch.upsert({
                    where: { id: tenantBranchId },
                    update: {},
                    create: { id: tenantBranchId, gymId: tenantGymId, name: gymName, fitPassEnabled: false },
                });
            }

            const adminId = tenantBranchId ? `branch-admin:${tenantGymId}` : undefined;
            const admin = await tx.user.upsert({
                where: adminId ? { id: adminId } : { email },
                update: {},
                create: {
                    id: adminId, name: adminName, email, username, password: passwordHash, gymId: tenantGymId,
                    branchId: tenantBranchId, role: 'h4_admin', isVerified: true,
                },
            });
            if (admin.gymId !== tenantGymId || admin.role !== 'h4_admin' || admin.branchId !== tenantBranchId) {
                throw new Error('That email belongs to a different account.');
            }
            if (replaceCredentials) {
                await tx.user.update({
                    where: { id: admin.id },
                    data: { name: adminName, username, password: passwordHash, failedLoginAttempts: 0, lockUntil: null },
                });
            }
        });
        console.log(`Workspace ${tenantGymId} is ready for ${username || email}.`);
    } finally {
        await prisma.$disconnect();
    }
}

main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});
