import express from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../config/database.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { createUserSchema, createStoreSchema, validate } from '../utils/validations.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(authorize('system_administrator'));

// Dashboard stats
router.get('/dashboard', async (req, res) => {
  try {
    const usersCount = await pool.query('SELECT COUNT(*) as count FROM users');
    const storesCount = await pool.query('SELECT COUNT(*) as count FROM stores');
    const ratingsCount = await pool.query('SELECT COUNT(*) as count FROM ratings');

    res.json({
      stats: {
        totalUsers: parseInt(usersCount.rows[0].count),
        totalStores: parseInt(storesCount.rows[0].count),
        totalRatings: parseInt(ratingsCount.rows[0].count),
      },
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create user (normal user or admin)
router.post('/users', validate(createUserSchema), async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    // Check if user already exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const result = await pool.query(
      'INSERT INTO users (name, email, password, address, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, address, role',
      [name, email, hashedPassword, address || null, role]
    );

    res.status(201).json({
      message: 'User created successfully',
      user: result.rows[0],
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all users with filters
router.get('/users', async (req, res) => {
  try {
    const { name, email, address, role, sortBy = 'name', sortOrder = 'asc' } = req.query;

    let query = `
      SELECT u.id, u.name, u.email, u.address, u.role,
      COALESCE(AVG(r.rating), 0) as rating
      FROM users u
      LEFT JOIN stores s ON s.owner_id = u.id
      LEFT JOIN ratings r ON r.store_id = s.id
    `;

    const conditions = [];
    const params = [];
    let paramCount = 0;

    if (name) {
      paramCount++;
      conditions.push(`u.name ILIKE $${paramCount}`);
      params.push(`%${name}%`);
    }

    if (email) {
      paramCount++;
      conditions.push(`u.email ILIKE $${paramCount}`);
      params.push(`%${email}%`);
    }

    if (address) {
      paramCount++;
      conditions.push(`u.address ILIKE $${paramCount}`);
      params.push(`%${address}%`);
    }

    if (role) {
      paramCount++;
      conditions.push(`u.role = $${paramCount}`);
      params.push(role);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ` GROUP BY u.id, u.name, u.email, u.address, u.role`;

    // Validate sortBy and sortOrder
    const validSortFields = ['name', 'email', 'address', 'role'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'name';
    const order = sortOrder.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

    query += ` ORDER BY u.${sortField} ${order}`;

    const result = await pool.query(query, params);

    const users = result.rows.map(user => ({
      ...user,
      rating: parseFloat(user.rating),
    }));

    res.json({ users });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user details
router.get('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.address, u.role,
       COALESCE(AVG(r.rating), 0) as rating
       FROM users u
       LEFT JOIN stores s ON s.owner_id = u.id
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE u.id = $1
       GROUP BY u.id, u.name, u.email, u.address, u.role`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];
    user.rating = parseFloat(user.rating);

    res.json({ user });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create store
router.post('/stores', validate(createStoreSchema), async (req, res) => {
  try {
    const { name, email, address, owner_id } = req.body;

    // Check if store already exists
    const existingStore = await pool.query(
      'SELECT id FROM stores WHERE email = $1',
      [email]
    );

    if (existingStore.rows.length > 0) {
      return res.status(400).json({ error: 'Store email already registered' });
    }

    // If owner_id is provided, verify it's a store owner
    if (owner_id) {
      const ownerCheck = await pool.query(
        'SELECT role FROM users WHERE id = $1',
        [owner_id]
      );

      if (ownerCheck.rows.length === 0) {
        return res.status(404).json({ error: 'Owner not found' });
      }

      if (ownerCheck.rows[0].role !== 'store_owner') {
        return res.status(400).json({ error: 'User must be a store owner' });
      }
    }

    // Create store
    const result = await pool.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES ($1, $2, $3, $4) RETURNING id, name, email, address, owner_id',
      [name, email, address || null, owner_id || null]
    );

    res.status(201).json({
      message: 'Store created successfully',
      store: result.rows[0],
    });
  } catch (error) {
    console.error('Create store error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all stores with filters
router.get('/stores', async (req, res) => {
  try {
    const { name, email, address, sortBy = 'name', sortOrder = 'asc' } = req.query;

    let query = `
      SELECT s.id, s.name, s.email, s.address,
      COALESCE(AVG(r.rating), 0) as rating
      FROM stores s
      LEFT JOIN ratings r ON r.store_id = s.id
    `;

    const conditions = [];
    const params = [];
    let paramCount = 0;

    if (name) {
      paramCount++;
      conditions.push(`s.name ILIKE $${paramCount}`);
      params.push(`%${name}%`);
    }

    if (email) {
      paramCount++;
      conditions.push(`s.email ILIKE $${paramCount}`);
      params.push(`%${email}%`);
    }

    if (address) {
      paramCount++;
      conditions.push(`s.address ILIKE $${paramCount}`);
      params.push(`%${address}%`);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ` GROUP BY s.id, s.name, s.email, s.address`;

    // Validate sortBy and sortOrder
    const validSortFields = ['name', 'email', 'address', 'rating'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'name';
    const order = sortOrder.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

    if (sortField === 'rating') {
      query += ` ORDER BY rating ${order}`;
    } else {
      query += ` ORDER BY s.${sortField} ${order}`;
    }

    const result = await pool.query(query, params);

    const stores = result.rows.map(store => ({
      ...store,
      rating: parseFloat(store.rating),
    }));

    res.json({ stores });
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
