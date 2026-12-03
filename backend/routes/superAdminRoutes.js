const express = require('express');
const router = express.Router();
const {
    getOrCreateH4Gym,
    getDedicatedAdmins,
    getAdminAccountScopes,
    createDedicatedAdmin,
    updateDedicatedAdmin,
    deleteDedicatedAdmin,
} = require('../controllers/superAdminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/h4-gym', protect, authorize('superadmin', 'h4_admin'), getOrCreateH4Gym);

router.use('/admins', protect, authorize('superadmin'));
router.route('/admins')
    .get(getDedicatedAdmins)
    .post(createDedicatedAdmin);

router.get('/admin-scopes', protect, authorize('superadmin'), getAdminAccountScopes);

router.route('/admins/:id')
    .put(updateDedicatedAdmin)
    .delete(deleteDedicatedAdmin);

module.exports = router;
