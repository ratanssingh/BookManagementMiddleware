// routes/imageRoutes.js
const express = require('express');
const { serveImage } = require('../controllers/blogController');

const router = express.Router();

// GET /images/:filename
router.get('/:filename', serveImage);

module.exports = router;
