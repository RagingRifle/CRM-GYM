const express = require('express');
const { protect, authorize } = require('../middleware/authMiddleware');
const controller = require('../controllers/communicationController');
const { requireFeature } = require('../middleware/workspaceFeatures');

const router = express.Router();
router.use(protect, authorize('admin', 'h4_admin', 'h4_branch_admin', 'superadmin', 'receptionist'));
router.use((req, res, next) => {
  if (!req.user.gymId || req.user.gymId === 'SYSTEM') return res.status(400).json({ message: 'Select a gym first.' });
  next();
});
router.get('/settings', controller.getSettings);
router.put('/rules/:trigger', requireFeature('automations'), controller.updateRule);
router.get('/recipients', controller.getRecipients);
router.post('/send', controller.sendReminder);

module.exports = router;
