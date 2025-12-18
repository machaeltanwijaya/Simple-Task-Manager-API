const Task = require('../models/task.model');

// Fungsi untuk validasi input task
const validateTaskInput = (data, isUpdate = false) => {
  const errors = [];
  const allowedStatuses = ['pending', 'in_progress', 'done'];

  // Validasi title: wajib diisi saat membuat task baru
  if (!isUpdate && (!data.title || data.title.trim() === '')) {
    errors.push('Title is required');
  }

  // Validasi panjang title maksimal 200 karakter
  if (data.title && data.title.length > 200) {
    errors.push('Title cannot exceed 200 characters');
  }

  // Validasi panjang deskripsi maksimal 1000 karakter
  if (data.description && data.description.length > 1000) {
    errors.push('Description cannot exceed 1000 characters');
  }

  // Validasi status: hanya boleh pending, in_progress, atau done
  if (data.status && !allowedStatuses.includes(data.status)) {
    errors.push('Status must be one of: pending, in_progress, done');
  }

  // Validasi prioritas: harus angka 1-5
  if (data.priority !== undefined && data.priority !== null && data.priority !== '') {
    const priority = Number(data.priority);
    if (!Number.isInteger(priority) || priority < 1 || priority > 5) {
      errors.push('Priority must be an integer between 1 and 5');
    }
  }

  // Validasi due_date: harus format tanggal yang valid
  if (data.due_date) {
    const dueDate = new Date(data.due_date);
    if (isNaN(dueDate.getTime())) {
      errors.push('Due date must be a valid date');
    }
  }

  return errors;
};

const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, due_date } = req.body;

    // Validasi input sebelum menyimpan ke database
    const validationErrors = validateTaskInput(req.body, false);
    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors
      });
    }

    const taskData = {
      title: title.trim(),
      description: description ? description.trim() : undefined,
      status: status || 'pending',
      priority: priority ? Number(priority) : undefined,
      due_date: due_date ? new Date(due_date) : undefined
    };

    const task = await Task.create(taskData);

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: task
    });
  } catch (error) {
    // Menangani error validasi dari Mongoose
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: messages
      });
    }

    // Menangani error server
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

const getAllTasks = async (req, res) => {
  try {
    const { status, q, priority, sort } = req.query;
    
    const filter = {};

    // Validasi query parameter status
    if (status) {
      const allowedStatuses = ['pending', 'in_progress', 'done'];
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid status. Must be one of: pending, in_progress, done'
        });
      }
      filter.status = status;
    }

    // Validasi query parameter priority
    if (priority) {
      const priorityNum = Number(priority);
      if (!Number.isInteger(priorityNum) || priorityNum < 1 || priorityNum > 5) {
        return res.status(400).json({
          success: false,
          message: 'Priority must be an integer between 1 and 5'
        });
      }
      filter.priority = priorityNum;
    }

    if (q && q.trim() !== '') {
      const searchRegex = new RegExp(q.trim(), 'i');
      filter.$or = [
        { title: searchRegex },
        { description: searchRegex }
      ];
    }

    let sortOptions = { created_at: -1 }; 
    if (sort) {
      const sortField = sort.startsWith('-') ? sort.substring(1) : sort;
      const sortOrder = sort.startsWith('-') ? -1 : 1;
      const allowedSortFields = ['created_at', 'updated_at', 'priority', 'due_date', 'title'];
      
      if (allowedSortFields.includes(sortField)) {
        sortOptions = { [sortField]: sortOrder };
      }
    }

    const tasks = await Task.find(filter).sort(sortOptions);

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    // Menangani error server
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validasi format ID harus sesuai MongoDB ObjectId (24 karakter hex)
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID format'
      });
    }

    const task = await Task.findById(id);

    // Error handling jika task tidak ditemukan
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    res.status(200).json({
      success: true,
      data: task
    });
  } catch (error) {
    // Menangani error server
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, status, priority, due_date } = req.body;

    // Validasi format ID harus sesuai MongoDB ObjectId (24 karakter hex)
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID format'
      });
    }

    const existingTask = await Task.findById(id);
    
    // Error handling jika task tidak ditemukan
    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Validasi input sebelum update
    const validationErrors = validateTaskInput(req.body, true);
    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors
      });
    }

    const updateData = {};
    
    if (title !== undefined) {
      updateData.title = title.trim();
    }
    
    if (description !== undefined) {
      updateData.description = description ? description.trim() : null;
    }
    
    if (status !== undefined) {
      updateData.status = status;
    }
    
    if (priority !== undefined) {
      updateData.priority = priority !== null && priority !== '' ? Number(priority) : null;
    }
    
    if (due_date !== undefined) {
      updateData.due_date = due_date ? new Date(due_date) : null;
    }

    const task = await Task.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: task
    });
  } catch (error) {
    // Menangani error validasi dari Mongoose
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: messages
      });
    }

    // Menangani error server
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    // Validasi format ID harus sesuai MongoDB ObjectId (24 karakter hex)
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID format'
      });
    }

    const task = await Task.findByIdAndDelete(id);

    // Error handling jika task tidak ditemukan
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: task
    });
  } catch (error) {
    // Menangani error server
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask
};
