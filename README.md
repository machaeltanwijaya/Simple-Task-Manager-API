# Simple Task Manager API

A RESTful API for managing tasks built with Node.js, Express.js, and MongoDB.

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - MongoDB ODM

## Project Structure

```
project/
├── src/
│   ├── app.js              # Main application entry point
│   ├── config/
│   │   └── db.js           # Database configuration
│   ├── controllers/
│   │   └── task.controller.js  # Task controller logic
│   ├── models/
│   │   └── task.model.js   # Task Mongoose model
│   └── routes/
│       └── task.routes.js  # Task routes
├── .env                    # Environment variables (create from .env.example)
├── .env.example            # Environment variables template
├── package.json
└── README.md
```

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd simple-task-manager
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Copy `.env.example` to `.env` and update the values:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` file:
   ```
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/task_manager
   ```

4. **Start MongoDB**
   
   Make sure MongoDB is running on your system.

5. **Run the application**
   
   Development mode (with auto-reload):
   ```bash
   npm run dev
   ```
   
   Production mode:
   ```bash
   npm start
   ```

6. **Access the API**
   
   The API will be available at `http://localhost:3000`

## API Endpoints

### Base URL
```
http://localhost:3000
```

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/tasks` | Create a new task |
| GET | `/tasks` | Get all tasks |
| GET | `/tasks/:id` | Get task by ID |
| PUT | `/tasks/:id` | Update task |
| DELETE | `/tasks/:id` | Delete task |

## API Documentation

### 1. Create Task

**POST** `/tasks`

Request Body:
```json
{
  "title": "Complete project",
  "description": "Finish the backend API project",
  "status": "pending",
  "priority": 3,
  "due_date": "2025-12-31"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| title | String | Yes | Task title (max 200 chars) |
| description | String | No | Task description (max 1000 chars) |
| status | String | No | `pending`, `in_progress`, or `done` (default: `pending`) |
| priority | Number | No | 1-5 (1 = lowest, 5 = highest) |
| due_date | Date | No | Due date in ISO format |

Response (201 Created):
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "_id": "...",
    "title": "Complete project",
    "description": "Finish the backend API project",
    "status": "pending",
    "priority": 3,
    "due_date": "2025-12-31T00:00:00.000Z",
    "created_at": "2025-12-18T10:00:00.000Z",
    "updated_at": "2025-12-18T10:00:00.000Z"
  }
}
```

### 2. Get All Tasks

**GET** `/tasks`

Query Parameters:
| Parameter | Description |
|-----------|-------------|
| status | Filter by status (`pending`, `in_progress`, `done`) |
| q | Search in title and description |
| priority | Filter by priority (1-5) |
| sort | Sort by field (prefix with `-` for descending, e.g., `-created_at`) |

Examples:
```
GET /tasks?status=pending
GET /tasks?q=project
GET /tasks?priority=3
GET /tasks?status=pending&sort=-priority
```

Response (200 OK):
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "...",
      "title": "Task 1",
      "status": "pending",
      ...
    },
    {
      "_id": "...",
      "title": "Task 2",
      "status": "pending",
      ...
    }
  ]
}
```

### 3. Get Task by ID

**GET** `/tasks/:id`

Response (200 OK):
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "title": "Complete project",
    "description": "Finish the backend API project",
    "status": "pending",
    "priority": 3,
    "due_date": "2025-12-31T00:00:00.000Z",
    "created_at": "2025-12-18T10:00:00.000Z",
    "updated_at": "2025-12-18T10:00:00.000Z"
  }
}
```

### 4. Update Task

**PUT** `/tasks/:id`

Request Body (all fields optional):
```json
{
  "title": "Updated title",
  "status": "in_progress",
  "priority": 5
}
```

Response (200 OK):
```json
{
  "success": true,
  "message": "Task updated successfully",
  "data": {
    "_id": "...",
    "title": "Updated title",
    "status": "in_progress",
    "priority": 5,
    ...
  }
}
```

### 5. Delete Task

**DELETE** `/tasks/:id`

Response (200 OK):
```json
{
  "success": true,
  "message": "Task deleted successfully",
  "data": {
    "_id": "...",
    "title": "Deleted task",
    ...
  }
}
```

## Error Responses

### Validation Error (400)
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "Title is required",
    "Priority must be an integer between 1 and 5"
  ]
}
```

### Not Found (404)
```json
{
  "success": false,
  "message": "Task not found"
}
```

### Server Error (500)
```json
{
  "success": false,
  "message": "Server error",
  "error": "Error details..."
}
```

## Features

- ✅ Full CRUD operations for tasks
- ✅ Input validation with detailed error messages
- ✅ Search functionality (title and description)
- ✅ Filter by status and priority
- ✅ Sorting support
- ✅ MongoDB ObjectId validation
- ✅ Automatic timestamps (created_at, updated_at)
- ✅ Clean and consistent API responses

## Testing with cURL

```bash
# Create a task
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "My first task", "description": "This is a test", "priority": 3}'

# Get all tasks
curl http://localhost:3000/tasks

# Get tasks with filter
curl "http://localhost:3000/tasks?status=pending&q=test"

# Get single task
curl http://localhost:3000/tasks/<task_id>

# Update task
curl -X PUT http://localhost:3000/tasks/<task_id> \
  -H "Content-Type: application/json" \
  -d '{"status": "in_progress"}'

# Delete task
curl -X DELETE http://localhost:3000/tasks/<task_id>
```

## License

ISC
