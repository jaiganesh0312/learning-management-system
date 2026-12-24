const fs = require('fs');
const path = require('path');

// The player reports every 10 s; a larger gap means it was paused or closed
const MAX_CREDIT_SECONDS = 20;
// 90% of the video, watched at no more than the player's top speed of 2x
const REQUIRED_FRACTION = 0.9 / 2;

/** Summed from the HLS playlist, or else the duration entered for the material. */
function videoDuration(material) {
  const playlist = path.join(__dirname, '../uploads/courses', material.courseId,
    'materials', material.id, 'hls', 'master.m3u8');
  if (!fs.existsSync(playlist)) return material.duration || null;
  const total = [...fs.readFileSync(playlist, 'utf8').matchAll(/^#EXTINF:([\d.]+)/gm)]
    .reduce((sum, match) => sum + Number(match[1]), 0);
  return total || material.duration || null;
}

/** Seconds to add, measured by the server clock and not by the client. */
function creditSince(lastAccessedAt, now = new Date()) {
  if (!lastAccessedAt) return 0;
  const elapsed = Math.round((now - new Date(lastAccessedAt)) / 1000);
  return Math.min(Math.max(elapsed, 0), MAX_CREDIT_SECONDS);
}

function watchedEnough(material, watchedSeconds) {
  if (material.type !== 'video') return true;
  const duration = videoDuration(material);
  return !duration || watchedSeconds >= Math.floor(duration * REQUIRED_FRACTION);
}

module.exports = { creditSince, watchedEnough };
