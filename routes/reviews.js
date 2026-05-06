const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET all reviews (For Admin)
router.get('/', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT r.id, r.user_id, r.rating, r.comment, r.created_at, r.status,
             u.username, u.full_name,
             h.title as house_title
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      JOIN houses h ON r.house_id = h.id
      ORDER BY r.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// GET reviews by house_id
router.get('/house/:house_id', async (req, res) => {
  try {
    const { house_id } = req.params;
    const result = await db.query('SELECT * FROM reviews WHERE house_id = $1', [house_id]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// POST review
router.post('/', async (req, res) => {
  try {
    const { house_id, user_id, rating, comment } = req.body;
    const result = await db.query(
      'INSERT INTO reviews (house_id, user_id, rating, comment) VALUES ($1, $2, $3, $4) RETURNING id',
      [house_id, user_id, rating, comment]
    );
    res.status(201).json({ message: 'Review added successfully', id: result.rows[0].id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// DELETE review
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM reviews WHERE id = $1', [id]);
    res.json({ message: 'Review deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// UPDATE review status (Approve/Reject)
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'approved' or 'pending' (or reject -> delete)
    
    await db.query('UPDATE reviews SET status = $1 WHERE id = $2', [status, id]);
    res.json({ message: 'Review status updated successfully', status });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
