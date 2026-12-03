const { tiers, legacyTier } = require('../config/subscriptionTiers');

const selectedTier = process.env.TENANT_PLAN || legacyTier;
if (!Object.hasOwn(tiers, selectedTier)) throw new Error('Invalid TENANT_PLAN configuration.');
const workspacePlan = tiers[selectedTier];

const hasFeature = feature => workspacePlan.features.includes(feature);

function requireFeature(feature) {
    return (_req, res, next) => {
        if (hasFeature(feature)) return next();
        const upgrade = Object.values(tiers).find(tier => tier.features.includes(feature));
        return res.status(403).json({
            code: 'PLAN_FEATURE_REQUIRED',
            message: `Available on the ${upgrade.name} plan. Contact your workspace provider to upgrade.`,
        });
    };
}

module.exports = { workspacePlan, hasFeature, requireFeature };
