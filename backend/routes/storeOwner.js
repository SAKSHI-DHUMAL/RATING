import express from 'express';
import { pool } from '../config/database.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);
router.use(authorize('store_owner'));

// Get store owner dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const ownerId = req.user.id;

    // Get store owned by this user
    const storeResult = await pool.query(
      'SELECT id, name FROM stores WHERE owner_id = $1',
      [ownerId]
    );

    if (storeResult.rows.length === 0) {
      return res.status(404).json({ error: 'No store found for this owner' });
    }

    const store = storeResult.rows[0];

    // Get average rating
    const ratingResult = await pool.query(
      'SELECT COALESCE(AVG(rating), 0) as average_rating, COUNT(*) as total_ratings FROM ratings WHERE store_id = $1',
      [store.id]
    );

    // Get users who rated
    const usersResult = await pool.query(
      `SELECT u.id, u.name, u.email, u.address, r.rating, r.created_at
       FROM ratings r
       JOIN users u ON u.id = r.user_id
       WHERE r.store_id = $1
       ORDER BY r.created_at DESC`,
      [store.id]
    );

    res.json({
      store: {
        id: store.id,
        name: store.name,
      },
      averageRating: parseFloat(ratingResult.rows[0].average_rating),
      totalRatings: parseInt(ratingResult.rows[0].total_ratings),
      users: usersResult.rows.map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        rating: user.rating,
        ratedAt: user.created_at,
      })),
    });
  } catch (error) {
    console.error('Store owner dashboard error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
