const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'SCMS',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

app.get('/api/health', (req, res) => res.json({ ok: true, message: 'SCMS backend is running.' }));

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'admin' && password === 'admin123') {
    return res.json({ ok: true, message: 'Login successful.' });
  }
  return res.status(401).json({ ok: false, message: 'Invalid username or password.' });
});

app.get('/api/suppliers', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM supplier ORDER BY supplierCode');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch suppliers', error: error.message });
  }
});

app.post('/api/suppliers', async (req, res) => {
  const { supplierCode, supplierName, telephone, address, email } = req.body;
  try {
    await pool.query(
      'INSERT INTO supplier (supplierCode, supplierName, telephone, address, email) VALUES (?, ?, ?, ?, ?)',
      [supplierCode, supplierName, telephone, address, email]
    );
    res.status(201).json({ ok: true, message: 'Supplier saved.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to save supplier', error: error.message });
  }
});

app.get('/api/shipments', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM shipment ORDER BY shipmentNumber');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch shipments', error: error.message });
  }
});

app.post('/api/shipments', async (req, res) => {
  const { shipmentNumber, shipmentDate, shipmentStatus, destination } = req.body;
  try {
    await pool.query(
      'INSERT INTO shipment (shipmentNumber, shipmentDate, shipmentStatus, destination) VALUES (?, ?, ?, ?)',
      [shipmentNumber, shipmentDate, shipmentStatus, destination]
    );
    res.status(201).json({ ok: true, message: 'Shipment saved.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to save shipment', error: error.message });
  }
});

app.put('/api/shipments/:id', async (req, res) => {
  const { shipmentNumber, shipmentDate, shipmentStatus, destination } = req.body;
  try {
    await pool.query(
      'UPDATE shipment SET shipmentNumber=?, shipmentDate=?, shipmentStatus=?, destination=? WHERE id=?',
      [shipmentNumber, shipmentDate, shipmentStatus, destination, req.params.id]
    );
    res.json({ ok: true, message: 'Shipment updated.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update shipment', error: error.message });
  }
});

app.delete('/api/shipments/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM shipment WHERE id=?', [req.params.id]);
    res.json({ ok: true, message: 'Shipment deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete shipment', error: error.message });
  }
});

app.get('/api/deliveries', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM delivery ORDER BY deliveryCode');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch deliveries', error: error.message });
  }
});

app.post('/api/deliveries', async (req, res) => {
  const { deliveryCode, deliveryDate, quantityDelivered, deliveryStatus } = req.body;
  try {
    await pool.query(
      'INSERT INTO delivery (deliveryCode, deliveryDate, quantityDelivered, deliveryStatus) VALUES (?, ?, ?, ?)',
      [deliveryCode, deliveryDate, quantityDelivered, deliveryStatus]
    );
    res.status(201).json({ ok: true, message: 'Delivery saved.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to save delivery', error: error.message });
  }
});

app.put('/api/deliveries/:id', async (req, res) => {
  const { deliveryCode, deliveryDate, quantityDelivered, deliveryStatus } = req.body;
  try {
    await pool.query(
      'UPDATE delivery SET deliveryCode=?, deliveryDate=?, quantityDelivered=?, deliveryStatus=? WHERE id=?',
      [deliveryCode, deliveryDate, quantityDelivered, deliveryStatus, req.params.id]
    );
    res.json({ ok: true, message: 'Delivery updated.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update delivery', error: error.message });
  }
});

app.delete('/api/deliveries/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM delivery WHERE id=?', [req.params.id]);
    res.json({ ok: true, message: 'Delivery deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete delivery', error: error.message });
  }
});

app.get('/api/reports', async (req, res) => {
  const range = req.query.range || 'monthly';
  try {
    const supplierCount = await pool.query('SELECT COUNT(*) AS count FROM supplier');
    const shipmentCount = await pool.query('SELECT COUNT(*) AS count FROM shipment');
    const deliveryCount = await pool.query('SELECT COUNT(*) AS count FROM delivery');

    const fromDate = (() => {
      const now = new Date();
      if (range === 'daily') {
        now.setHours(0, 0, 0, 0);
      } else if (range === 'weekly') {
        const day = now.getDay();
        const diff = day === 0 ? -6 : 1 - day;
        now.setDate(now.getDate() + diff);
        now.setHours(0, 0, 0, 0);
      } else {
        now.setDate(1);
        now.setHours(0, 0, 0, 0);
      }
      return now.toISOString().slice(0, 10);
    })();

    const [supplierRows] = await pool.query('SELECT COUNT(*) AS count FROM supplier WHERE createdAt >= ?', [fromDate]);
    const [shipmentRows] = await pool.query('SELECT COUNT(*) AS count FROM shipment WHERE shipmentDate >= ?', [fromDate]);
    const [deliveryRows] = await pool.query('SELECT COUNT(*) AS count FROM delivery WHERE deliveryDate >= ?', [fromDate]);

    res.json({
      range,
      totals: {
        suppliers: supplierCount[0][0].count,
        shipments: shipmentCount[0][0].count,
        deliveries: deliveryCount[0][0].count,
      },
      currentWindow: {
        suppliers: supplierRows[0].count,
        shipments: shipmentRows[0].count,
        deliveries: deliveryRows[0].count,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to generate reports', error: error.message });
  }
});

const startServer = (port) => {
  const server = app.listen(port, () => {
    console.log(`SCMS backend running on port ${port}`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.log(`Port ${port} is busy. Trying ${port + 1}...`);
      server.close(() => startServer(port + 1));
      return;
    }

    console.error('Server error:', error);
    process.exit(1);
  });
};

startServer(PORT);
