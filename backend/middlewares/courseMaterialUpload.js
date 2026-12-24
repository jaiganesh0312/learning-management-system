const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../uploads');
const courseMaterialsDir = path.join(uploadDir, 'course-materials');

if (!fs.existsSync(courseMaterialsDir)) {
  fs.mkdirSync(courseMaterialsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, courseMaterialsDir);
  },
  filename: function (req, file, cb) {
    // Create unique filename with timestamp and original extension
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    // Sanitize filename to remove special characters but keep extension
    const sanitizedOriginalName = file.originalname.replace(/[^a-zA-Z0-9.]/g, '_');
    cb(null, uniqueSuffix + '-' + sanitizedOriginalName);
  }
});

// No HTML, SVG or scripts: uploaded files are opened in the learner's browser
const ALLOWED = new Set([
  '.mp4', '.m4v', '.mov', '.webm', '.mkv', '.avi', '.pdf', '.doc', '.docx', '.ppt', '.pptx',
  '.xls', '.xlsx', '.txt', '.zip', '.png', '.jpg', '.jpeg',
]);

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (ALLOWED.has(path.extname(file.originalname).toLowerCase())) return cb(null, true);
    cb(Object.assign(new Error('This file type is not allowed'), { status: 400 }));
  },
  limits: { fileSize: Number(process.env.MAX_UPLOAD_MB || 1024) * 1024 * 1024 },
});

module.exports = upload;
