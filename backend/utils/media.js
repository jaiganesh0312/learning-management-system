const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/auth');

// A separate key, so a media link can never be used as a login token
const MEDIA_SECRET = crypto.createHmac('sha256', JWT_SECRET).update('media').digest('hex');
const HOUR = 60 * 60;

/**
 * <video> and <iframe> cannot send an Authorization header, so files are served
 * from short-lived signed URLs. Expiry is rounded to the hour (4-5 h lifetime)
 * so the URL stays stable between requests and players do not reload.
 */
function signMediaToken(materialId, userId) {
  const exp = (Math.floor(Date.now() / 1000 / HOUR) + 5) * HOUR;
  return jwt.sign({ m: materialId, u: userId, exp }, MEDIA_SECRET, { noTimestamp: true });
}

const verifyMediaToken = (token) => jwt.verify(token, MEDIA_SECRET, { algorithms: ['HS256'] });

/** Replace stored file paths with signed URLs, or remove them without access. */
function presentMaterial(material, userId, hasAccess) {
  const data = typeof material.toJSON === 'function' ? material.toJSON() : { ...material };
  if (!hasAccess) return { ...data, fileUrl: null, streamUrl: null };

  const base = `/media/${signMediaToken(data.id, userId)}`;
  const streaming = data.transcodingStatus === 'completed' && Boolean(data.streamUrl);
  let { fileUrl } = data;
  if (fileUrl?.startsWith('/uploads/')) {
    // Once a video has a stream, the original file is no longer handed out
    fileUrl = streaming ? null : `${base}/file`;
  }
  return { ...data, fileUrl, streamUrl: streaming ? `${base}/master.m3u8` : null };
}

module.exports = { signMediaToken, verifyMediaToken, presentMaterial };
