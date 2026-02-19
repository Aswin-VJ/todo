console.log("Starting server.js...");
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./auth'); // Assuming auth.js file contains register and login routes
const db = require('./db'); // Assuming this file connects to your MySQL database
const authMiddleware = require('./middleware/authMiddleware');
// const authMiddleware = require('.middleware/authMiddleware');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());  // Enable Cross-Origin Request Sharing
app.use(express.json());  // Parse incoming JSON data

// Routes for authentication
app.post('/api/register', authRoutes.register);
app.post('/api/login', authRoutes.login);

//GET-user todos from db

app.get('/api/user', authMiddleware, (req, res) => {
  const userId = req.user.userId; // FROM TOKEN
  console.log('Received request for user info');
  const query = 'SELECT * FROM todoData WHERE user_id <> ?';
  db.query(query, [userId], (err, results) => {

    if (err) {
      console.error('Error fetching user info:', err);
      return res.status(500).json({ error: 'Database fetch error' });
    }
    console.log('User info fetched successfully:', results);
    res.status(200).json(results);
  });
});



// Simple API route
app.get('/', (req, res) => {
  res.send('Welcome to the ToDo API');
});

// Test route to check the server
app.get('/hello', (req, res) => {
  console.log('Hello route accessed');
  res.send('Welcome hello to the ToDo API');
});

// POST endpoint to create a new todo
app.post('/api/todos', authMiddleware, (req, res) => {
  const { title, description } = req.body;
  const userId = req.user.userId;
  console.log('Received POST request to create todo', req.body);

  // SQL query to insert new todo into the database
  const insertQuery = 'INSERT INTO todoData (title, description, user_id) VALUES (?, ?, ?)';

  db.query(insertQuery, [title, description, userId], (err, results) => {
    if (err) {
      console.error('Error inserting todo:', err);
      return res.status(500).json({ error: 'Database insertion error' });
    } else {
      res.status(201).json({ message: 'Todo created successfully', todoId: results.insertId });
    }
  });
});

// PUT endpoint to update a todo by ID
app.put('/api/todos/:id', authMiddleware, (req, res) => {
  const { title, description } = req.body;
  const { id } = req.params;

  console.log('Received PUT request to update todo');
  console.log('Request body:', { title, description });
  console.log('Todo ID from URL:', id);

  const updateQuery = 'UPDATE todoData SET title = ?, description = ? WHERE todo_id = ?';

  db.query(updateQuery, [title, description, id], (err, results) => {
    if (err) {
      console.error('Error updating todo:', err);
      return res.status(500).json({ error: 'Database update error' });
    } else {
      console.log('Database query results:', results);
      res.status(200).json({ message: 'Todo updated successfully' });
    }
  });
});

// DELETE endpoint to delete a todo by ID
app.delete('/api/todos/:id', authMiddleware, (req, res) => {
  const { id } = req.params;

  console.log('Received DELETE request for todo ID:', id);

  // SQL query to delete a todo by ID
  const deleteQuery = 'DELETE FROM todoData WHERE todo_id = ?';

  db.query(deleteQuery, [id], (err, results) => {
    if (err) {
      console.error('Error deleting todo:', err);
      return res.status(500).json({ error: 'Database delete error' });
    }

    if (results.affectedRows === 0) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    res.status(200).json({ message: 'Todo deleted successfully' });
  });
});

// GET endpoint to fetch all todos
app.get('/api/todos', authMiddleware, (req, res) => {
  const userId = req.user.userId; // FROM TOKEN

  const query = 'SELECT * FROM todoData WHERE user_id = ?';

  db.query(query, [userId], (err, results) => {
    if (err) {
      console.error('Error fetching todos:', err);
      return res.status(500).json({ error: 'Database fetch error' });
    }

    res.status(200).json(results);
  });
});

// Server setup
const port = process.env.PORT || 5000;
console.log("Attempting to listen on port", port);
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

app.post('/api/logout', (req, res) => {
  const refreshToken = req.cookies?.refresh_token;

  if (!refreshToken) {
    return res.status(200).json({ message: 'Logged out' });
  }

  // Delete refresh token from DB
  const query = 'DELETE FROM refresh_tokens WHERE refresh_token = ?';
  db.query(query, [refreshToken], () => {
    // Clear cookie
    res.clearCookie('refresh_token', {
      httpOnly: true,
      sameSite: 'Strict',
      secure: process.env.NODE_ENV === 'production'
    });

    res.status(200).json({ message: 'Logout successful' });
  });
});


// ---------------- FRIENDS API ----------------

// GET /api/users - List users for suggestions (excluding self and existing friends/requests)
app.get('/api/users', authMiddleware, (req, res) => {
  const userId = req.user.userId;
  const query = `
      SELECT u.user_id, u.username,
      (
        SELECT status 
        FROM friends f 
        WHERE (f.user_id_1 = u.user_id AND f.user_id_2 = ?) 
           OR (f.user_id_1 = ? AND f.user_id_2 = u.user_id)
      ) as friend_status
      FROM user u 
      WHERE u.user_id != ?
    `;
  db.query(query, [userId, userId, userId], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(results);
  });
});

// POST /api/friends/request - Send friend request
app.post('/api/friends/request', authMiddleware, (req, res) => {
  const userId = req.user.userId;
  const { friendId } = req.body;

  // Check if request already exists
  const checkQuery = 'SELECT * FROM friends WHERE (user_id_1 = ? AND user_id_2 = ?) OR (user_id_1 = ? AND user_id_2 = ?)';
  db.query(checkQuery, [userId, friendId, friendId, userId], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (results.length > 0) return res.status(400).json({ message: 'Friend request already exists or already friends' });

    const insertQuery = 'INSERT INTO friends (user_id_1, user_id_2, status) VALUES (?, ?, "pending")';
    db.query(insertQuery, [userId, friendId], (err, result) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.status(201).json({ message: 'Friend request sent' });
    });
  });
});

// GET /api/friends/requests - Get incoming friend requests
app.get('/api/friends/requests', authMiddleware, (req, res) => {
  const userId = req.user.userId;
  const query = `
        SELECT f.id, u.username, u.user_id
        FROM friends f
        JOIN user u ON f.user_id_1 = u.user_id
        WHERE f.user_id_2 = ? AND f.status = 'pending'
    `;
  db.query(query, [userId], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(results);
  });
});

// PUT /api/friends/accept/:requestId - Accept friend request
app.put('/api/friends/accept/:requestId', authMiddleware, (req, res) => {
  console.log("Accepting friend request", req.params.requestId);
  const requestId = req.params.requestId;
  const userId = req.user.userId; // Ensure the user accepting is the recipient

  const query = 'UPDATE friends SET status = "accepted" WHERE id = ? AND user_id_2 = ?';
  db.query(query, [requestId, userId], (err, result) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Request not found or not authorized' });
    res.json({ message: 'Friend request accepted' });
  });
});

// GET /api/friends - List accepted friends
app.get('/api/friends', authMiddleware, (req, res) => {
  const userId = req.user.userId;
  const query = `
        SELECT u.user_id, u.username 
        FROM friends f
        JOIN user u ON (f.user_id_1 = u.user_id OR f.user_id_2 = u.user_id)
        WHERE (f.user_id_1 = ? OR f.user_id_2 = ?) 
        AND f.status = 'accepted' 
        AND u.user_id != ?
    `;
  db.query(query, [userId, userId, userId], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(results);
  });
});

// GET /api/friends/:friendId/todos - Get friend's todos
app.get('/api/friends/:friendId/todos', authMiddleware, (req, res) => {
  const userId = req.user.userId;
  const friendId = req.params.friendId;

  // Verify friendship
  const checkQuery = `
        SELECT * FROM friends 
        WHERE ((user_id_1 = ? AND user_id_2 = ?) OR (user_id_1 = ? AND user_id_2 = ?)) 
        AND status = 'accepted'
    `;
  db.query(checkQuery, [userId, friendId, friendId, userId], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (results.length === 0) return res.status(403).json({ error: 'Not authorized to view these todos' });

    const todoQuery = 'SELECT * FROM todoData WHERE user_id = ?';
    db.query(todoQuery, [friendId], (err, todos) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json(todos);
    });
  });
});


