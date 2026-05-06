const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET user's favorites
router.get('/user/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;
    const result = await db.query(
      `SELECT f.id as favorite_id, h.* 
       FROM favorites f
       JOIN houses h ON f.house_id = h.id
       WHERE f.user_id = $1`, 
      [user_id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// POST toggle favorite
router.post('/', async (req, res) => {
  try {
    const { user_id, house_id } = req.body;
    
    // Check if it already exists
    const check = await db.query('SELECT id FROM favorites WHERE user_id = $1 AND house_id = $2', [user_id, house_id]);
    if (check.rows.length > 0) {
      // Remove it
      await db.query('DELETE FROM favorites WHERE id = $1', [check.rows[0].id]);
      return res.json({ message: 'Removed from favorites' });
    } else {
      // Add it
      const result = await db.query(
        'INSERT INTO favorites (user_id, house_id) VALUES ($1, $2) RETURNING id',
        [user_id, house_id]
      );
      return res.status(201).json({ message: 'Added to favorites', id: result.rows[0].id });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
