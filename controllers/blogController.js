// controllers/blogController.js
const path = require('path');
const fs = require('fs').promises;
const { getAllBlogs, getBlogById, createBlog, updateBlog, deleteBlog, searchBlogsByTitle, paginate } = require('../models/blogModel');

const UPLOAD_DIR = path.resolve(__dirname, '..', 'uploads');

async function create(req, res) {
  try {
    const { title, content } = req.body;
    let image = null;
    if (req.file) {
      // store relative path so it's easy to serve: '/uploads/<filename>'
      image = `/uploads/${req.file.filename}`;
    }
    const blog = await createBlog({ title, content, image });
    res.status(201).json(blog);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

async function list(req, res) {
  try {
    let blogs = await getAllBlogs();

    // optional search: ?q=term
    if (req.query.q) {
      blogs = await searchBlogsByTitle(req.query.q);
    }

    // optional pagination ?page=1&limit=5
    if (req.query.page || req.query.limit) {
      const paged = await paginate(blogs, req.query.page, req.query.limit);
      return res.json(paged);
    }

    res.json(blogs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

async function getOne(req, res) {
  try {
    const blog = await getBlogById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    res.json(blog);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

async function update(req, res) {
  try {
    const { title, content } = req.body;
    let image;
    if (req.file) {
      image = `/uploads/${req.file.filename}`;
    }
    const updated = await updateBlog(req.params.id, { title, content, image });
    if (!updated) return res.status(404).json({ message: 'Blog not found' });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

async function remove(req, res) {
  try {
    const success = await deleteBlog(req.params.id);
    if (!success) return res.status(404).json({ message: 'Blog not found' });
    res.json({ message: 'Blog deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

async function serveImage(req, res) {
  try {
    const filename = req.params.filename;
    const filePath = path.join(UPLOAD_DIR, filename);
    try {
      await fs.access(filePath); // throws if not exists
      return res.sendFile(filePath);
    } catch {
      return res.status(404).json({ message: 'Image not found' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

module.exports = {
  create,
  list,
  getOne,
  update,
  remove,
  serveImage
};
