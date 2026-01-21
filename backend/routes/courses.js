// courses route removed — no longer used in Freelance Manager

const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.status(410).json({ message: 'This endpoint has been deprecated. Use /api/tasks instead.' });
});

module.exports = router; 
