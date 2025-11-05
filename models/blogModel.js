// models/blogModel.js
const fs = require('fs').promises;
const path = require('path');

const DB_PATH = path.resolve(__dirname, '..', 'db.json');

async function readDB() {
  const data = await fs.readFile(DB_PATH, 'utf8');
  return JSON.parse(data);
}

async function writeDB(db) {
  await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

async function getAllBlogs() {
  const db = await readDB();
  return db.blogs;
}

async function getBlogById(id) {
  const db = await readDB();
  return db.blogs.find(b => b.id === Number(id)) || null;
}

async function createBlog({ title, content, image }) {
  const db = await readDB();
  // auto-increment id
  const nextId = db.blogs.reduce((max, b) => Math.max(max, b.id || 0), 0) + 1;
  const blog = {
    id: nextId,
    title,
    content,
    image: image || null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  db.blogs.push(blog);
  await writeDB(db);
  return blog;
}

async function updateBlog(id, { title, content, image }) {
  const db = await readDB();
  const idx = db.blogs.findIndex(b => b.id === Number(id));
  if (idx === -1) return null;
  const existing = db.blogs[idx];
  const updated = {
    ...existing,
    title: title !== undefined ? title : existing.title,
    content: content !== undefined ? content : existing.content,
    image: image !== undefined ? image : existing.image,
    updatedAt: new Date().toISOString()
  };
  db.blogs[idx] = updated;
  await writeDB(db);
  return updated;
}

async function deleteBlog(id) {
  const db = await readDB();
  const idx = db.blogs.findIndex(b => b.id === Number(id));
  if (idx === -1) return false;
  db.blogs.splice(idx, 1);
  await writeDB(db);
  return true;
}

// Optional helpers: search by title, pagination
async function searchBlogsByTitle(q) {
  const blogs = await getAllBlogs();
  const term = String(q || '').toLowerCase();
  if (!term) return blogs;
  return blogs.filter(b => b.title.toLowerCase().includes(term));
}

async function paginate(blogs, page = 1, limit = 5) {
  page = Number(page) || 1;
  limit = Number(limit) || 5;
  const start = (page - 1) * limit;
  const end = start + limit;
  const total = blogs.length;
  return {
    page,
    limit,
    total,
    pages: Math.ceil(total / limit),
    data: blogs.slice(start, end)
  };
}

module.exports = {
  getAllBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
  searchBlogsByTitle,
  paginate
};
