const path = require('path');
const fs = require('fs');
const { CourseMaterial, Enrollment } = require('../models');

// ffmpeg writes segments as plain "<name>.ts" files. Anything else (including
// encoded "../") must never reach the filesystem.
const SEGMENT_NAME = /^[A-Za-z0-9_-]+\.ts$/;

/**
 * Get HLS playlist (.m3u8)
 */
const getPlaylist = async (req, res) => {
    try {
        const { materialId } = req.params;

        // Security check: Ensure user has access (e.g., enrolled)
        // For now, we'll fetch the material to get the course ID
        const material = await CourseMaterial.findByPk(materialId);
        if (!material) {
            return res.status(404).send('Material not found');
        }

        // Check enrollment if needed (omitted for brevity, can duplicate logic from CourseController)

        const filePath = path.join(__dirname, '../uploads/courses', material.courseId, 'materials', materialId, 'hls', 'master.m3u8');

        if (!fs.existsSync(filePath)) {
            return res.status(404).send('Stream not found');
        }

        res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
        const readStream = fs.createReadStream(filePath);
        readStream.pipe(res);
    } catch (error) {
        console.error('Error serving playlist:', error);
        res.status(500).send('Server Error');
    }
};

/**
 * Get HLS segment (.ts)
 */
const getSegment = async (req, res) => {
    try {
        const { materialId, segment } = req.params;

        if (!SEGMENT_NAME.test(segment)) {
            return res.status(404).send('Segment not found');
        }

        const material = await CourseMaterial.findByPk(materialId);
        if (!material) {
            return res.status(404).send('Material not found');
        }

        const filePath = path.join(__dirname, '../uploads/courses', material.courseId, 'materials', materialId, 'hls', segment);

        if (!fs.existsSync(filePath)) {
            return res.status(404).send('Segment not found');
        }

        res.setHeader('Content-Type', 'video/MP2T');
        const readStream = fs.createReadStream(filePath);
        readStream.pipe(res);
    } catch (error) {
        console.error('Error serving segment:', error);
        res.status(500).send('Server Error');
    }
};

module.exports = {
    getPlaylist,
    getSegment
};
