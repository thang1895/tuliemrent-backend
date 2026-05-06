const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET all amenities
router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM amenities');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// GET amenities for a specific house
router.get('/house/:house_id', async (req, res) => {
  try {
    const { house_id } = req.params;
    const result = await db.query(
      `SELECT a.* FROM amenities a
       JOIN house_amenities ha ON a.id = ha.amenity_id
       WHERE ha.house_id = $1`, 
      [house_id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// POST new amenity mapping to a house (Supports single ID or multiple IDs)
router.post('/house', async (req, res) => {
  try {
    const { house_id, amenity_id, amenity_ids } = req.body;
    
    // 1. Thêm nhiều tiện ích cùng lúc (Truyền lên một mảng vd: "amenity_ids": [1,2,3,4])
    if (amenity_ids && Array.isArray(amenity_ids)) {
      for (let id of amenity_ids) {
        // Lệnh ON CONFLICT DO NOTHING giúp bỏ qua lỗi nếu tiện ích đó đã được cấy vào nhà rồi
        await db.query(
          'INSERT INTO house_amenities (house_id, amenity_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
          [house_id, id]
        );
      }
      return res.status(201).json({ message: 'Amenities added successfully' });
    }

    // 2. Thêm từng cái một (Cách cũ, truyền amenity_id: 1)
    if (amenity_id) {
      await db.query(
        'INSERT INTO house_amenities (house_id, amenity_id) VALUES ($1, $2)',
        [house_id, amenity_id]
      );
      return res.status(201).json({ message: 'Amenity added to house' });
    }

    res.status(400).json({ error: 'Please provide amenity_id or an array of amenity_ids' });
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Amenity already exists for this house' });
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
