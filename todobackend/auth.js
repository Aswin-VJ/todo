const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require("./db");
const crypto = require('crypto');
const app = express();

// Middleware to parse JSON requests
app.use(express.json());

// Helper function to generate JWT token
const generateJWT = (userId, username) => {
  return jwt.sign(
    { userId, username },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }  // JWT will expire in 1 hour
  );
};

// Helper function to generate Refresh Token
const generateRefreshToken = (userId) => {
  return new Promise((resolve, reject) => {
    const refreshToken = crypto.randomBytes(64).toString('hex'); // Create a random refresh token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);  // Refresh token expires in 7 days

    // Insert the refresh token into the database
    const query = 'INSERT INTO refresh_tokens (user_id, refresh_token, expires_at) VALUES (?, ?, ?)';
    db.query(query, [userId, refreshToken, expiresAt], (err, results) => {
      if (err) {
        reject(err);
      } else {
        resolve(refreshToken);  // Return the generated refresh token
      }
    });
  });
};
// Register route
const register = async (req, res) => {
  console.log('Register route accessed');
  console.log('Request body:', req.body);

  const { username, password } = req.body;

  // Validate input
  if (!username || !password) {
    console.warn('Missing username or password');
    return res.status(400).json({
      message: 'Please provide username and password'
    });
  }

  try {
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log('Password hashed successfully');

    // Insert user
    const query = 'INSERT INTO user (username, password) VALUES (?, ?)';
    db.query(query, [username, hashedPassword], (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({
          message: 'Error registering user'
        });
      }
      console.log('Database insertion successful',results);
      console.log('User inserted:', {
        userId: results.insertId,
        username
      });

      res.status(201).json({
        message: 'User registered successfully'
      });
    });

  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({
      message: 'Internal server error'
    });
  }
};

// Login route
const login = (req, res) => {
  const { username, password } = req.body;
  console.log('Login route accessed');
  console.log('Request body:', req.body);

  // Ensure both fields are provided
  if (!username || !password) {
    return res.status(400).json({ message: 'Please provide username and password' });
  }
  console.log('Attempting to find user in database');
  // Query the database to find the user by username
  const query = 'SELECT user_id, username, password FROM user WHERE username = ?';
  db.query(query, [username], async (err, results) => {
    if (err || results.length === 0) {
      return res.status(400).json({ message: 'Invalid username or password' });
    }
    console.log('User found in database:', results[0].username);

    // Compare the provided password with the stored hashed password
    bcrypt.compare(password, results[0].password, async (err, isMatch) => {
      if (err || !isMatch) {
        return res.status(400).json({ message: 'Invalid username or password' });
      }
      console.log('Password match successful');

      console.log(results[0]);

      // Generate JWT token (access token)
      const jwtToken = generateJWT(results[0].user_id, results[0].username);

      // Generate refresh token and store it in the database
      try {
        const refreshToken = await generateRefreshToken(results[0].user_id);

        // Send refresh token in HTTP-only cookie
        res.cookie('refresh_token', refreshToken, {
          httpOnly: true,  // Prevent access to cookie by JavaScript (XSS protection)
          secure: process.env.NODE_ENV === 'production',  // Set to true for production (HTTPS)
          maxAge: 7 * 24 * 60 * 60 * 1000,  // 7 days expiration for refresh token
          sameSite: 'Strict'  // CSRF protection
        });
        console.log('Refresh token generated and stored in cookie');

        // Send JWT token to the client as part of the response body
        res.status(200).json({
          message: 'Login successful',
          token: jwtToken  // Send the JWT token (access token)
        });
      } catch (err) {
        console.log('Error generating or storing refresh token:', err);
        res.status(500).json({ message: 'Error generating or storing refresh token' });
      }
    });
  });
};

module.exports = { register, login };
