const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');

// GET all houses
router.get('/', async (req, res) => {
  try {
    const { search, minPrice, maxPrice } = req.query;
    let query = `
      SELECT h.*, 
        (SELECT COALESCE(ROUND(AVG(rating), 1), 0) FROM reviews WHERE house_id = h.id AND status = 'approved') as rating,
        (SELECT COUNT(id) FROM reviews WHERE house_id = h.id AND status = 'approved') as review_count,
        (SELECT COUNT(id) FROM bookings WHERE house_id = h.id AND status = 'pending') as pending_renters
      FROM houses h
      WHERE 1=1
    `;
    let params = [];
    let paramCount = 1;

    if (minPrice) {
      query += ` AND h.price_per_night >= $${paramCount}`;
      params.push(minPrice);
      paramCount++;
    }

    if (maxPrice) {
      query += ` AND h.price_per_night <= $${paramCount}`;
      params.push(maxPrice);
      paramCount++;
    }

    if (search) {
      query += ` AND (h.title ILIKE $${paramCount} OR h.address ILIKE $${paramCount} OR h.city ILIKE $${paramCount})`;
      params.push(`%${search}%`);
      paramCount++;
    }

    // Default order by newest
    query += ` ORDER BY h.id DESC`;

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// GET house by id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const houseQuery = `
      SELECT h.*, 
        (SELECT COALESCE(ROUND(AVG(rating), 1), 0) FROM reviews WHERE house_id = h.id AND status = 'approved') as rating,
        (SELECT COUNT(id) FROM reviews WHERE house_id = h.id AND status = 'approved') as review_count,
        (SELECT COUNT(id) FROM bookings WHERE house_id = h.id AND status = 'pending') as pending_renters
      FROM houses h
      WHERE h.id = $1
    `;
    const result = await db.query(houseQuery, [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'House not found' });
    
    const house = result.rows[0];
    
    // Get reviews for this house
    const reviewsResult = await db.query(`
      SELECT r.*, u.username 
      FROM reviews r 
      LEFT JOIN users u ON r.user_id = u.id 
      WHERE r.house_id = $1 AND r.status = 'approved'
      ORDER BY r.created_at DESC
    `, [id]);
    
    house.reviews = reviewsResult.rows;
    res.json(house);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// POST a new house
router.post('/', adminAuth, async (req, res) => {
  try {
    const { 
      host_id, title, description, price_per_night, address, 
      city, country, latitude, longitude, max_guests, bedrooms, bathrooms 
    } = req.body;
    
    const result = await db.query(
      `INSERT INTO houses (host_id, title, description, price_per_night, address, city, country, latitude, longitude, max_guests, bedrooms, bathrooms)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id`,
      [host_id, title, description, price_per_night, address, city, country, latitude, longitude, max_guests, bedrooms, bathrooms]
    );
    res.status(201).json({ message: 'House created successfully', id: result.rows[0].id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error', detail: err.message, exact_error: err.detail });
  }
});

// PUT (Update) a house
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      title, description, price_per_night, address, 
      city, country, latitude, longitude, max_guests, bedrooms, bathrooms 
    } = req.body;
    
    // Check if house exists
    const houseCheck = await db.query('SELECT * FROM houses WHERE id = $1', [id]);
    if (houseCheck.rows.length === 0) return res.status(404).json({ error: 'House not found' });
    
    const result = await db.query(
      `UPDATE houses 
       SET title = $1, description = $2, price_per_night = $3, address = $4, city = $5, country = $6, latitude = $7, longitude = $8, max_guests = $9, bedrooms = $10, bathrooms = $11
       WHERE id = $12 RETURNING *`,
      [title, description, price_per_night, address, city, country, latitude, longitude, max_guests, bedrooms, bathrooms, id]
    );

    res.json({ message: 'House updated successfully', house: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// DELETE house
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Delete related records to prevent foreign key constraint violations
    await db.query('DELETE FROM house_amenities WHERE house_id = $1', [id]);
    await db.query('DELETE FROM images WHERE house_id = $1', [id]);
    await db.query('DELETE FROM reviews WHERE house_id = $1', [id]);
    await db.query('DELETE FROM favorites WHERE house_id = $1', [id]);
    
    // Delete the house
    await db.query('DELETE FROM houses WHERE id = $1', [id]);
    res.json({ message: 'House deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
