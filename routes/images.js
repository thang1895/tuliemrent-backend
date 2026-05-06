const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

// GET images by house_id
router.get('/house/:house_id', async (req, res) => {
  try {
    const { house_id } = req.params;
    const result = await db.query('SELECT * FROM images WHERE house_id = $1', [house_id]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// POST a new image with file upload
router.post('/', [auth, upload.single('image')], async (req, res) => {
  try {
    const { house_id, is_primary } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload an image file' });
    }

    const image_url = `/uploads/${req.file.filename}`;

    const result = await db.query(
      'INSERT INTO images (house_id, image_url, is_primary) VALUES ($1, $2, $3) RETURNING id',
      [house_id, image_url, is_primary || false]
    );
    res.status(201).json({ message: 'Image uploaded and added successfully', id: result.rows[0].id, image_url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});
// DELETE image
router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM images WHERE id = $1', [id]);
    res.json({ message: 'Image deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
