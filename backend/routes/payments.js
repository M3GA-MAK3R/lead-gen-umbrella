import express from 'express';
const router = express.Router();

router.post('/create-intent', (req, res) => {
  res.json({ success: true, message: 'Payments not implemented - development mode' });
});

export default router;
