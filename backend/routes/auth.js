import express from 'express';
const router = express.Router();

// Basic auth endpoints
router.post('/login', (req, res) => {
  res.json({ success: true, message: 'Auth not implemented - development mode' });
});

router.post('/logout', (req, res) => {
  res.json({ success: true });
});

export default router;
