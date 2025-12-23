const express = require('express');
const router = express.Router();
const streamingController = require('../controllers/streamingController');
const { authMiddleware } = require('../middlewares/authMiddleware');

// Route to get the playlist
router.get('/:materialId/master.m3u8', authMiddleware, streamingController.getPlaylist);

// Route to get segments
router.get('/:materialId/:segment', authMiddleware, streamingController.getSegment);

module.exports = router;
