import bcrypt from 'bcryptjs';
import { pool } from '../config/database.js';
import dotenv from 'dotenv';

dotenv.config();

const createAdmin = async () => {
  try {
    const name = 'System Administrator';
    const email = 'admin@example.com';
    const password = 'Admin123!'; // Change this to your desired password
    const address = 'Admin Address';
    
    // Check if admin already exists
    const existingAdmin = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    if (existingAdmin.rows.length > 0) {
      console.log('Admin user already exists. Updating password...');
      
      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);
      
      // Update existing admin
      await pool.query(
        'UPDATE users SET password = $1, role = $2, name = $3, address = $4 WHERE email = $5',
        [hashedPassword, 'system_administrator', name, address, email]
      );
      
      console.log('Admin user password updated successfully!');
      console.log('Email:', email);
      console.log('Password:', password);
    } else {
      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);
      
      // Create admin user
      await pool.query(
        'INSERT INTO users (name, email, password, address, role) VALUES ($1, $2, $3, $4, $5)',
        [name, email, hashedPassword, address, 'system_administrator']
      );
      
      console.log('Admin user created successfully!');
      console.log('Email:', email);
      console.log('Password:', password);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin user:', error);
    process.exit(1);
  }
};

createAdmin();
