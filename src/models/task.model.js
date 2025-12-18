const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'in_progress', 'done'],
        message: 'Status must be one of: pending, in_progress, done'
      },
      default: 'pending'
    },
    priority: {
      type: Number,
      min: [1, 'Priority must be at least 1'],
      max: [5, 'Priority cannot exceed 5'],
      validate: {
        validator: function(v) {
          return v === undefined || v === null || (Number.isInteger(v) && v >= 1 && v <= 5);
        },
        message: 'Priority must be an integer between 1 and 5'
      }
    },
    due_date: {
      type: Date,
      validate: {
        validator: function(v) {
          return v === undefined || v === null || v instanceof Date;
        },
        message: 'Due date must be a valid date'
      }
    }
  },
  {
    timestamps: {
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    }
  }
);

taskSchema.index({ title: 'text', description: 'text' });
taskSchema.index({ status: 1 });
taskSchema.index({ priority: 1 });

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
