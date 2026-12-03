const jwt = require('jsonwebtoken');
const { tenantGymId } = require('../config/tenant');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
        ...(tenantGymId && { audience: tenantGymId }),
    });
};

module.exports = generateToken;
