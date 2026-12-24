const express = require('express');
const router = express.Router();
const media = require('../controllers/mediaController');

// No authMiddleware: the signed token in the path is the credential. Segment
// URLs in the playlist are relative, so they inherit the token.
router.get('/:token/file', media.getFile);
router.get('/:token/master.m3u8', media.getPlaylist);
router.get('/:token/:segment', media.getSegment);

module.exports = router;
