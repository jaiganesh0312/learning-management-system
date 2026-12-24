const express = require('express');
const router = express.Router();
const systemSettingsController = require('../controllers/systemSettingsController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { requirePermission } = require('../middlewares/rbacMiddleware');
const PERMISSIONS = require('../constants/permissions');

router.use(authMiddleware);
router.use(requirePermission(PERMISSIONS.MANAGE_SYSTEM_SETTINGS));

router.get('/', systemSettingsController.getSettings);
router.put('/', systemSettingsController.updateSettings);

module.exports = router;
