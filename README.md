# Simple Task Manager API

Project backend sederhana untuk mengelola task menggunakan **Node.js**, **Express**, dan **MongoDB**

---

## Tech Stack

* Node.js
* Express.js
* MongoDB
* Mongoose

---

## Struktur Folder

```
project/
├── src/
│   ├── app.js
│   ├── config/db.js
│   ├── controllers/task.controller.js
│   ├── models/task.model.js
│   └── routes/task.routes.js
├── .env
├── .env.example
├── package.json
└── README.md
```

---

## Cara Menjalankan Project

### 1. Install dependency

```bash
npm install
```

### 2. Setup environment variable

Copy file `.env.example` menjadi `.env`

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/task_manager
```

### 3. Pastikan MongoDB berjalan

MongoDB harus sudah aktif (local atau Atlas).

### 4. Jalankan server

```bash
npm run dev
```

atau

```bash
npm start
```

Server akan berjalan di:

```
http://localhost:3000
```

---

## Endpoint API

### Create Task

**POST** `/tasks`

```json
{
  "title": "Belajar Express",
  "description": "Membuat REST API sederhana",
  "priority": 3
}
```

---

### Get All Tasks

**GET** `/tasks`

Query opsional:

* `status`
* `priority`
* `q` (search)
* `sort`

Contoh:

```
GET /tasks?status=pending
GET /tasks?q=belajar
```

---

### Get Task by ID

**GET** `/tasks/:id`

---

### Update Task

**PUT** `/tasks/:id`

```json
{
  "status": "in_progress"
}
```

---

### Delete Task

**DELETE** `/tasks/:id`

---

## Catatan

* Semua response menggunakan format JSON
* Validasi input menggunakan Mongoose
* Menggunakan timestamps otomatis (`createdAt`, `updatedAt`)
