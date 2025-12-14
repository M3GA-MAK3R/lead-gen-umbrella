import express from 'express';
const router = express.Router();

router.get('/dashboard', (req, res) => {
  res.json({ success: true, data: { metrics: {} } });
});

export default router;
