const express = require('express');
const authService = require('./AuthService');
const requireAuth = require('./authMiddleware');

const router = express.Router();

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  res.json(authService.login(username, password));
});

router.post('/logout', requireAuth, (req, res) => {
  authService.logout(req.token);
  res.json({ message: 'U shkycet me sukses' });
});

router.get('/me', requireAuth, (req, res) => {
  res.json(req.user);
});

module.exports = router;
