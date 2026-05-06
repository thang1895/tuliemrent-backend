const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');

// POST a new booking
router.post('/', auth, async (req, res) => {
  try {
    const { house_id, start_date, end_date, guests, total_price } = req.body;
    const user_id = req.user.id;

    if (!house_id || !start_date || !end_date || !total_price) {
      return res.status(400).json({ error: 'Please provide all required fields' });
    }

    const result = await db.query(
      `INSERT INTO bookings (user_id, house_id, start_date, end_date, guests, total_price, status) 
       VALUES ($1, $2, $3, $4, $5, $6, 'pending') RETURNING *`,
      [user_id, house_id, start_date, end_date, guests || 1, total_price]
    );

    res.status(201).json({ message: 'Booking request sent successfully', booking: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// GET all bookings for the logged-in user
router.get('/my-bookings', auth, async (req, res) => {
  try {
    const user_id = req.user.id;
    const result = await db.query(
      `SELECT b.*, h.title as house_title, h.address as house_address 
       FROM bookings b
       JOIN houses h ON b.house_id = h.id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
      [user_id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// GET all bookings (Admin only)
router.get('/', adminAuth, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT b.*, h.title as house_title, u.username, u.email, u.phone_number, u.full_name
       FROM bookings b
       JOIN houses h ON b.house_id = h.id
       JOIN users u ON b.user_id = u.id
       ORDER BY b.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// PUT update booking status (Admin only)
router.put('/:id/status', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const result = await db.query(
      'UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'Booking not found' });

    res.json({ message: 'Booking status updated successfully', booking: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
