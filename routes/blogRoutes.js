// routes/blogRoutes.js
const express = require('express');
const multer = require('multer');
const path = require('path');
const { create, list, getOne, update, remove } = require('../controllers/blogController');
const validateBlog = require('../middlewares/validateBlog');

const router = express.Router();

// Multer setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.resolve(__dirname, '..', 'uploads'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    // keep original extension
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  }
});
const upload = multer({ storage });

// POST /blogs/create → create blog with optional image
router.post('/create', upload.single('image'), validateBlog, create);

// GET /blogs/ → list
router.get('/', list);

// GET /blogs/:id → get single
router.get('/:id', getOne);

// PUT /blogs/:id → update (allow image upload)
router.put('/:id', upload.single('image'), validateBlog, update);

// DELETE /blogs/:id → delete
router.delete('/:id', remove);

module.exports = router;
