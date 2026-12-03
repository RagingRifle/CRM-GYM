const tenantGymId = process.env.TENANT_GYM_ID?.trim() || null;
const tenantBranchId = process.env.TENANT_BRANCH_ID?.trim() || null;

const customerRoles = new Set(['h4_admin', 'admin', 'trainer', 'receptionist', 'member']);

function canAccessTenant(user) {
    if (!tenantGymId) return true;

    const gymId = user?.gymId?.id || user?.gymId?._id || user?.gymId;
    return gymId === tenantGymId && customerRoles.has(user.role)
        && (!tenantBranchId || (user.branchId === tenantBranchId && user.role !== 'admin'));
}

module.exports = { tenantGymId, tenantBranchId, canAccessTenant };
