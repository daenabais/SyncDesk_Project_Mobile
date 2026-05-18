import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import pg from 'pg';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  host: process.env.SUPABASE_HOST,
  port: Number(process.env.SUPABASE_PORT) || 5432,
  user: process.env.SUPABASE_USER,
  password: process.env.SUPABASE_PASSWORD,
  database: process.env.SUPABASE_DB,
  ssl: process.env.NODE_ENV === 'production' 
       ? { rejectUnauthorized: false } 
       : false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});


async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API ROUTES ---

  // Auth: Login
  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    try {
      const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
      const user = result.rows[0];

      if (user && (password === user.password || await bcrypt.compare(password, user.password))) {
        // In a real app, use JWT. For this demo, we'll just return the user info.
        res.json({ id: user.id, email: user.email, full_name: user.full_name });
      } else {
        res.status(401).json({ error: 'Invalid credentials' });
      }
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Auth: Register
  app.post('/api/auth/register', async (req, res) => {
    const { email, full_name, password } = req.body;
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const result = await pool.query(
        'INSERT INTO users (email, full_name, password) VALUES ($1, $2, $3) RETURNING id, email, full_name',
        [email, full_name, hashedPassword]
      );
      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Registration failed' });
    }
  });

  // Dashboard Stats
  app.get('/api/stats', async (req, res) => {
    try {
      const statsQuery = `
        SELECT 
          COUNT(*) AS total_products,
          SUM(CASE WHEN stock < low_stock_threshold THEN 1 ELSE 0 END) AS low_stock,
          SUM(CASE WHEN stock < 10 THEN 1 ELSE 0 END) AS critical,
          COALESCE(SUM(stock), 0) AS total_stock
        FROM products
      `;
      const result = await pool.query(statsQuery);
      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to fetch stats' });
    }
  });

  // Products List
  app.get('/api/products', async (req, res) => {
    const { search, low_only } = req.query;
    try {
      let query = `
        SELECT p.*, c.name AS category_name, w.name AS warehouse_name, s.name AS supplier_name
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        LEFT JOIN warehouses w ON p.warehouse_id = w.id
        LEFT JOIN suppliers s ON p.supplier_id = s.id
        WHERE 1=1
      `;
      const params: any[] = [];
      
      if (search) {
        params.push(`%${search}%`);
        query += ` AND (p.sku ILIKE $${params.length} OR p.product_name ILIKE $${params.length} OR c.name ILIKE $${params.length} OR s.name ILIKE $${params.length})`;
      }
      
      if (low_only === 'true') {
        query += ` AND p.stock <= p.low_stock_threshold`;
      }
      
      query += ` ORDER BY p.stock ASC`;
      
      const result = await pool.query(query, params);
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to fetch products' });
    }
  });

  // Add Product
  app.post('/api/products', async (req, res) => {
    const { product_name, category_id, warehouse_id, supplier_id, stock, low_stock_threshold, username } = req.body;
    try {
      // Simple SKU generation
      const countRes = await pool.query('SELECT COUNT(*) FROM products');
      const count = parseInt(countRes.rows[0].count) + 1;
      const sku = `SKU-${count.toString().padStart(3, '0')}`;

      const result = await pool.query(
        'INSERT INTO products (sku, product_name, category_id, warehouse_id, supplier_id, stock, low_stock_threshold) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
        [sku, product_name, category_id || null, warehouse_id || null, supplier_id || null, stock, low_stock_threshold]
      );
      
      const product = result.rows[0];

      // Log action
      await pool.query(
        'INSERT INTO logs (product_id, action_type, details, username) VALUES ($1, $2, $3, $4)',
        [product.id, 'added', `SKU ${sku} | ${product_name} | Stock ${stock}`, username || 'system']
      );

      res.json(product);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to add product' });
    }
  });

  // Update Stock
  app.patch('/api/products/:id/stock', async (req, res) => {
    const { id } = req.params;
    const { stock, old_stock, username } = req.body;
    try {
      const result = await pool.query(
        'UPDATE products SET stock = $1 WHERE id = $2 RETURNING *',
        [stock, id]
      );
      const product = result.rows[0];

      // Log action
      await pool.query(
        'INSERT INTO logs (product_id, action_type, details, username) VALUES ($1, $2, $3, $4)',
        [id, 'updated', `Stock ${old_stock} → ${stock}`, username || 'system']
      );

      // Alert log if goes below threshold
      if (stock <= product.low_stock_threshold && old_stock > product.low_stock_threshold) {
         await pool.query(
          'INSERT INTO logs (product_id, action_type, details, username) VALUES ($1, $2, $3, $4)',
          [id, 'alert', `Stock dropped to ${stock} (threshold: ${product.low_stock_threshold})`, 'system']
        );
      }

      res.json(product);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to update stock' });
    }
  });

  // Delete Product
  app.delete('/api/products/:id', async (req, res) => {
    const { id } = req.params;
    const { username, sku } = req.body;
    try {
      await pool.query('DELETE FROM products WHERE id = $1', [id]);
      
      // Log action
      await pool.query(
        'INSERT INTO logs (product_id, action_type, details, username) VALUES ($1, $2, $3, $4)',
        [null, 'deleted', `SKU ${sku} deleted`, username || 'system']
      );
      
      res.json({ success: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to delete product' });
    }
  });

  // Categories
  app.get('/api/categories', async (req, res) => {
    const result = await pool.query('SELECT c.*, COUNT(p.id) AS product_count FROM categories c LEFT JOIN products p ON p.category_id = c.id GROUP BY c.id ORDER BY c.name');
    res.json(result.rows);
  });
  app.post('/api/categories', async (req, res) => {
    const { name, description } = req.body;
    const result = await pool.query('INSERT INTO categories (name, description) VALUES ($1, $2) RETURNING *', [name, description]);
    res.json(result.rows[0]);
  });

  // Suppliers
  app.get('/api/suppliers', async (req, res) => {
    const result = await pool.query('SELECT s.*, COUNT(p.id) AS product_count FROM suppliers s LEFT JOIN products p ON p.supplier_id = s.id GROUP BY s.id ORDER BY s.name');
    res.json(result.rows);
  });
  app.post('/api/suppliers', async (req, res) => {
    const { name, contact_info, email } = req.body;
    const result = await pool.query('INSERT INTO suppliers (name, contact_info, email) VALUES ($1, $2, $3) RETURNING *', [name, contact_info, email]);
    res.json(result.rows[0]);
  });

  // Warehouses
  app.get('/api/warehouses', async (req, res) => {
    const result = await pool.query('SELECT w.*, COUNT(p.id) AS product_count FROM warehouses w LEFT JOIN products p ON p.warehouse_id = w.id GROUP BY w.id ORDER BY w.name');
    res.json(result.rows);
  });
  app.post('/api/warehouses', async (req, res) => {
    const { name, address } = req.body;
    const result = await pool.query('INSERT INTO warehouses (name, address) VALUES ($1, $2) RETURNING *', [name, address]);
    res.json(result.rows[0]);
  });

  // Logs
  app.get('/api/logs', async (req, res) => {
    const { search, limit = 50 } = req.query;
    let query = `
      SELECT l.*, p.product_name, p.sku
      FROM logs l
      LEFT JOIN products p ON l.product_id = p.id
    `;
    const params: any[] = [];
    if (search) {
      params.push(`%${search}%`);
      query += ` WHERE l.action_type ILIKE $1 OR l.details ILIKE $1 OR p.product_name ILIKE $1 OR p.sku ILIKE $1`;
    }
    query += ` ORDER BY l.created_at DESC LIMIT $${params.length + 1}`;
    params.push(limit);
    const result = await pool.query(query, params);
    res.json(result.rows);
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
