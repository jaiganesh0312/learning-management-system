const path = require('path');
const fs = require('fs');
const { CourseMaterial } = require('../models');
const { verifyMediaToken } = require('../utils/media');

const UPLOADS = path.join(__dirname, '../uploads');

// ffmpeg writes segments as plain "<name>.ts" files. Anything else (including
// encoded "../") must never reach the filesystem.
const SEGMENT_NAME = /^[A-Za-z0-9_-]+\.ts$/;

const findMaterial = async (req) => {
  const { m } = verifyMediaToken(req.params.token);
  return CourseMaterial.findByPk(m);
};

const send = (res, filePath, type) => {
  if (!fs.existsSync(filePath)) return res.status(404).send('Not found');
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, max-age=3600' });
  if (type) res.type(type);
  return res.sendFile(filePath, { cacheControl: false });
};

const serve = (resolve) => async (req, res) => {
  let material;
  try {
    material = await findMaterial(req);
  } catch {
    return res.status(401).send('Link expired or invalid');
  }
  if (!material) return res.status(404).send('Not found');
  return resolve(req, res, material);
};

const hlsDir = (material) =>
  path.join(UPLOADS, 'courses', material.courseId, 'materials', material.id, 'hls');

exports.getFile = serve((req, res, material) => {
  if (!material.fileUrl?.startsWith('/uploads/course-materials/')) return res.status(404).send('Not found');
  // basename: the stored value can never point outside the materials folder
  return send(res, path.join(UPLOADS, 'course-materials', path.basename(material.fileUrl)));
});

exports.getPlaylist = serve((req, res, material) =>
  send(res, path.join(hlsDir(material), 'master.m3u8'), 'application/vnd.apple.mpegurl'));

exports.getSegment = serve((req, res, material) => {
  if (!SEGMENT_NAME.test(req.params.segment)) return res.status(404).send('Not found');
  return send(res, path.join(hlsDir(material), req.params.segment), 'video/mp2t');
});
