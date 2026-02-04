import express from 'express';
import { pool } from '../config/database.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get all stores
router.get('/', authenticate, async (req, res) => {
  try {
    const { search, sortBy = 'name', sortOrder = 'asc' } = req.query;
    const userId = req.user.id;

    let query = `
      SELECT s.id, s.name, s.email, s.address,
      COALESCE(AVG(r.rating), 0) as overall_rating,
      COALESCE(ur.rating, 0) as user_rating
      FROM stores s
      LEFT JOIN ratings r ON r.store_id = s.id
      LEFT JOIN ratings ur ON ur.store_id = s.id AND ur.user_id = $1
    `;

    const params = [userId];

    if (search) {
      query += ` WHERE s.name ILIKE $2 OR s.address ILIKE $2`;
      params.push(`%${search}%`);
    }

    query += ` GROUP BY s.id, s.name, s.email, s.address, ur.rating`;

    // Validate sortBy and sortOrder
    const validSortFields = ['name', 'email', 'address', 'overall_rating'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'name';
    const order = sortOrder.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

    if (sortField === 'overall_rating') {
      query += ` ORDER BY overall_rating ${order}`;
    } else {
      query += ` ORDER BY s.${sortField} ${order}`;
    }

    const result = await pool.query(query, params);

    const stores = result.rows.map(store => ({
      ...store,
      overall_rating: parseFloat(store.overall_rating),
      user_rating: parseInt(store.user_rating) || null,
    }));

    res.json({ stores });
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get store by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT s.id, s.name, s.email, s.address,
       COALESCE(AVG(r.rating), 0) as overall_rating
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE s.id = $1
       GROUP BY s.id, s.name, s.email, s.address`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Store not found' });
    }

    const store = result.rows[0];
    store.overall_rating = parseFloat(store.overall_rating);

    res.json({ store });
  } catch (error) {
    console.error('Get store error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
