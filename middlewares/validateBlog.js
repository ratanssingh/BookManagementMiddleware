// middlewares/validateBlog.js
module.exports = function validateBlog(req, res, next) {
  // For PUT requests fields might be optional — we still allow partial updates.
  const method = req.method.toUpperCase();
  const { title, content } = req.body || {};

  if (method === 'POST') {
    if (!title || !content) {
      return res.status(400).json({ message: 'title and content are required' });
    }
  } else if (method === 'PUT') {
    // For update, at least one of these must be present
    if (!title && !content && !req.file) {
      return res.status(400).json({ message: 'Provide title or content or image to update' });
    }
  }

  next();
};
