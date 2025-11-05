// server.js
const express = require('express');
const path = require('path');
const blogRoutes = require('./routes/blogRoutes');
const imageRoutes = require('./routes/imageRoutes');
const requestLogger = require('./middlewares/requestLogger');
const morgan = require('morgan'); // optional: pretty logger

const app = express();
const PORT = process.env.PORT || 3000;

// Inbuilt middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Custom logger (request time)
app.use(requestLogger);

// Optional use of morgan too (uncomment if you like)
// app.use(morgan('dev'));

// Serve uploads statically at /uploads so images can also be accessed directly
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/blogs', blogRoutes);
app.use('/images', imageRoutes);

// Root
app.get('/', (req, res) => {
  res.send('Blog Management API (file-based DB)');
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Not found' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
