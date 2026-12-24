const express = require("express");
const router = express.Router();
const enquiryController = require("../controllers/enquiryController");
const { authMiddleware } = require("../middlewares/authMiddleware");
const { requirePermission } = require("../middlewares/rbacMiddleware");
const PERMISSIONS = require("../constants/permissions");

// Public route to submit enquiry
router.post("/", enquiryController.createEnquiry);

// Everything below exposes submitters' personal details: admins only
router.use(authMiddleware, requirePermission(PERMISSIONS.MANAGE_SYSTEM_SETTINGS));

router.get("/", enquiryController.getAllEnquiries);
router.get("/:id", enquiryController.getEnquiryById);
router.patch("/:id/status", enquiryController.updateEnquiryStatus);

module.exports = router;
