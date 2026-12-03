const { tenantGymId } = require('../config/tenant');

/**
 * Attaches `req.tenantFilter` — an object suitable for spreading into
 * any Prisma/MongooseAdapter query. Controllers use this instead of
 * manually checking gymId/branchId/role.
 *
 * Superadmin (gymId === 'SYSTEM'): empty filter (cross-gym).
 * Gym admin: { gymId: <their gym> }
 * Branch scoped: adds { branchId: <their branch> }
 * Query param override: ?gymId=xxx (for superadmin drilling into one gym)
 */
const tenantFilter = (req, res, next) => {
    if (tenantGymId) {
        req.tenantFilter = { gymId: tenantGymId };
        if (req.user?.branchId) req.tenantFilter.branchId = req.user.branchId;
        return next();
    }

    const filter = {};
    const headerGymId = req.headers['x-gym-id'];
    const headerBranchId = req.headers['x-branch-id'];

    if (req.query.gymId) {
        filter.gymId = req.query.gymId;
    } else if (headerGymId && headerGymId !== 'SYSTEM' && headerGymId !== 'null' && headerGymId !== 'undefined') {
        filter.gymId = headerGymId;
    } else if (req.user?.gymId && req.user.gymId !== 'SYSTEM' && req.user.role !== 'superadmin') {
        filter.gymId = req.user.gymId;
    }

    if (req.query.branchId) {
        filter.branchId = req.query.branchId;
    } else if (headerBranchId && headerBranchId !== 'null' && headerBranchId !== 'undefined') {
        filter.branchId = headerBranchId;
    } else if (req.user?.branchId) {
        filter.branchId = req.user.branchId;
    }

    req.tenantFilter = filter;
    next();
};

module.exports = tenantFilter;
