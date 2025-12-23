const ffmpeg = require('fluent-ffmpeg');
const ffmpegPath = require('ffmpeg-static');
const path = require('path');
const fs = require('fs-extra');
const { CourseMaterial } = require('../models');

// Set ffmpeg path
ffmpeg.setFfmpegPath(ffmpegPath);

/**
 * Transcodes a video file to HLS format
 * @param {string} inputPath - Absolute path to the input video file
 * @param {string} outputDir - Directory to save HLS segments and playlist
 * @param {string} materialId - ID of the course material
 * @param {string} baseUrl - Base URL for stream access
 */
const processVideo = async (inputPath, outputDir, materialId, baseUrl) => {
    try {
        // Ensure output directory exists
        await fs.ensureDir(outputDir);

        const playlistPath = path.join(outputDir, 'master.m3u8');

        console.log(`Starting transcoding for material ${materialId}`);
        console.log(`Input: ${inputPath}`);
        console.log(`Output: ${playlistPath}`);

        // Update status to processing
        await CourseMaterial.update(
            { transcodingStatus: 'processing' },
            { where: { id: materialId } }
        );

        return new Promise((resolve, reject) => {
            ffmpeg(inputPath, { timeout: 432000 })
                .addOptions([
                    '-profile:v baseline',
                    '-level 3.0',
                    '-start_number 0',
                    '-hls_time 10', // 10 second segments
                    '-hls_list_size 0', // Include all segments in the playlist
                    '-f hls'
                ])
                .output(playlistPath)
                .on('end', async () => {
                    console.log(`Transcoding finished for material ${materialId}`);

                    try {
                        await CourseMaterial.update({
                            transcodingStatus: 'completed',
                            streamUrl: `${baseUrl}/${materialId}/master.m3u8`
                        }, {
                            where: { id: materialId }
                        });
                        resolve();
                    } catch (err) {
                        console.error('Error updating material status:', err);
                        reject(err);
                    }
                })
                .on('error', async (err) => {
                    console.error(`Transcoding error for material ${materialId}:`, err);

                    await CourseMaterial.update({
                        transcodingStatus: 'failed'
                    }, {
                        where: { id: materialId }
                    });

                    reject(err);
                })
                .run();
        });
    } catch (error) {
        console.error('Error in processVideo:', error);
        throw error;
    }
};

module.exports = {
    processVideo
};
