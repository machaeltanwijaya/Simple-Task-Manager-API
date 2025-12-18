const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const taskRoutes = require('./routes/task.routes');

dotenv.config();

const app = express();

app.use(express.json());

app.use(express.urlencoded({ extended: true }));
connectDB();


app.use('/tasks', taskRoutes);

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Simple Task Manager API',
    version: '1.0.0',
    endpoints: {
      'POST /tasks': 'Create a new task',
      'GET /tasks': 'Get all tasks (query: status, q, priority, sort)',
      'GET /tasks/:id': 'Get task by ID',
      'PUT /tasks/:id': 'Update task',
      'DELETE /tasks/:id': 'Delete task'
    }
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}`);
});

module.exports = app;
