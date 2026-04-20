const express = require('express');
const router = express.Router();
const { User } = require('../models');
const bcrypt = require('bcrypt');

// Login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await User.findOne({ where: { username } });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    req.session.userId = user.id;
    res.json({
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      area: user.area
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// Get current user
router.get('/me', async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  try {
    const user = await User.findByPk(req.session.userId);
    if (!user) {
      // If user ID in session no longer exists (e.g. after DB reset), clear session
      req.session.destroy();
      return res.status(401).json({ message: 'Session invalid' });
    }
    res.json({
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      area: user.area
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// Logout
router.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ message: 'Logged out' });
});

module.exports = router;
