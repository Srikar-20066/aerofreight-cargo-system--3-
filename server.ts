import express, { Request, Response, NextFunction } from 'express';
import mysql from 'mysql2/promise';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import path from 'path';

dotenv.config();

async function startServer() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  // ── DB Pool (Lazy initialization to prevent crash if DB is not ready) ───────────────────────────
  let db: mysql.Pool | null = null;
  
  function getDb() {
    if (!db) {
      db = mysql.createPool({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASS,
        waitForConnections: true,
        connectionLimit: 10,
      });
    }
    return db;
  }

  // ── Mailer ───────────────────────────────────────────────────────────────────
  const mailer = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  async function sendMail(to: string, subject: string, html: string) {
    try {
      await mailer.sendMail({ from: process.env.SMTP_FROM, to, subject, html });
    } catch (e) {
      console.error('Mail error:', e);
    }
  }

  // ── JWT Auth Middleware ───────────────────────────────────────────────────────
  function authMiddleware(req: Request, res: Response, next: NextFunction) {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided' });
    try {
      (req as any).staff = jwt.verify(token, process.env.JWT_SECRET!);
      next();
    } catch {
      res.status(401).json({ error: 'Invalid token' });
    }
  }

  // ── AWB Generator ────────────────────────────────────────────────────────────
  function generateAWB(): string {
    return 'AWB' + Math.floor(100000000 + Math.random() * 900000000);
  }

  // ── Quote Calculator ─────────────────────────────────────────────────────────
  function calculateQuote(weight: number, dims: { l: number; w: number; h: number }, rate: number, distance: number, isExpress: boolean) {
    const volumetricWeight = (dims.l * dims.w * dims.h) / 6000;
    const chargeableWeight = Math.max(weight, volumetricWeight);
    const basePrice = chargeableWeight * rate * (distance / 1000);
    const fuelSurcharge = basePrice * 0.12;
    const securityFee = chargeableWeight * 0.15;
    const expressMultiplier = isExpress ? 1.6 : 1;
    const subtotal = (basePrice + fuelSurcharge + securityFee) * expressMultiplier;
    const tax = subtotal * 0.18;
    return {
      chargeableWeight: Math.round(chargeableWeight * 100) / 100,
      basePrice: Math.round(basePrice * 100) / 100,
      fuelSurcharge: Math.round(fuelSurcharge * 100) / 100,
      securityFee: Math.round(securityFee * 100) / 100,
      expressMultiplier,
      subtotal: Math.round(subtotal * 100) / 100,
      tax: Math.round(tax * 100) / 100,
      total: Math.round((subtotal + tax) * 100) / 100,
    };
  }

  // ════════════════════════════════════════
  // ROUTES
  // ════════════════════════════════════════

  // GET /api/routes
  app.get('/api/routes', async (_req, res) => {
    try {
      const [rows] = await getDb().query('SELECT * FROM routes');
      res.json(rows);
    } catch (e) {
      res.status(500).json({ error: 'Failed to fetch routes' });
    }
  });

  // POST /api/cargo-quote
  app.post('/api/cargo-quote', async (req, res) => {
    const { weight, dims, routeId, isExpress } = req.body;
    if (!weight || !dims || !routeId) return res.status(400).json({ error: 'weight, dims, routeId required' });
    try {
      const [rows]: any = await getDb().query('SELECT base_rate, distance_km FROM routes WHERE id = ?', [routeId]);
      if (!rows.length) return res.status(404).json({ error: 'Route not found' });
      const { base_rate, distance_km } = rows[0];
      const quote = calculateQuote(weight, dims, base_rate, distance_km, isExpress ?? false);
      res.json(quote);
    } catch (e) {
      res.status(500).json({ error: 'Quote calculation failed' });
    }
  });

  // GET /api/shipments
  app.get('/api/shipments', async (_req, res) => {
    try {
      const [shipments]: any = await getDb().query('SELECT * FROM shipments ORDER BY created_at DESC');
      const [logs]: any = await getDb().query('SELECT * FROM checkpoint_logs ORDER BY created_at ASC');
      const result = shipments.map((s: any) => ({
        ...s,
        checkpointLog: logs.filter((l: any) => l.awb === s.awb),
      }));
      res.json(result);
    } catch (e) {
      res.status(500).json({ error: 'Failed to fetch shipments' });
    }
  });

  // GET /api/track/:awb
  app.get('/api/track/:awb', async (req, res) => {
    try {
      const [rows]: any = await getDb().query('SELECT * FROM shipments WHERE awb = ?', [req.params.awb]);
      if (!rows.length) return res.status(404).json({ error: 'AWB not found' });
      const [logs]: any = await getDb().query('SELECT * FROM checkpoint_logs WHERE awb = ? ORDER BY created_at ASC', [req.params.awb]);
      res.json({ ...rows[0], checkpointLog: logs });
    } catch (e) {
      res.status(500).json({ error: 'Tracking lookup failed' });
    }
  });

  // POST /api/shipments
  app.post('/api/shipments', async (req, res) => {
    const { shipperName, shipperAddress, consigneeName, consigneeAddress, origin, destination, routeId, weight, dims, isExpress, consigneeEmail } = req.body;
    try {
      const [routeRows]: any = await getDb().query('SELECT base_rate, distance_km FROM routes WHERE id = ?', [routeId]);
      if (!routeRows.length) return res.status(404).json({ error: 'Route not found' });
      const { base_rate, distance_km } = routeRows[0];
      const quote = calculateQuote(weight, dims, base_rate, distance_km, isExpress ?? false);
      const awb = generateAWB();
      await getDb().query(
        `INSERT INTO shipments (awb, shipper_name, shipper_address, consignee_name, consignee_address, origin, destination, route_id, weight, length, width, height, is_express, status, total_price)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
        [awb, shipperName, shipperAddress, consigneeName, consigneeAddress, origin, destination, routeId, weight, dims.l, dims.w, dims.h, isExpress, quote.total]
      );
      if (consigneeEmail) {
        await sendMail(
          consigneeEmail,
          `AEROFREIGHT — Your AWB Confirmation: ${awb}`,
          `<h2>Shipment Booked</h2><p>AWB: <strong>${awb}</strong></p><p>From: ${origin} → To: ${destination}</p><p>Total: ₹${quote.total}</p><p>Track at: https://aerofreight.app/track/${awb}</p>`
        );
      }
      const [newShipment]: any = await getDb().query('SELECT * FROM shipments WHERE awb = ?', [awb]);
      res.status(201).json({ ...newShipment[0], checkpointLog: [] });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Booking failed' });
    }
  });

  // POST /api/update-checkpoint (JWT protected)
  app.post('/api/update-checkpoint', authMiddleware, async (req, res) => {
    const { awb, status, checkpoint } = req.body;
    if (!awb || status === undefined || !checkpoint) return res.status(400).json({ error: 'awb, status, checkpoint required' });
    try {
      const [rows]: any = await getDb().query('SELECT * FROM shipments WHERE awb = ?', [awb]);
      if (!rows.length) return res.status(404).json({ error: 'AWB not found' });
      await getDb().query('UPDATE shipments SET status = ? WHERE awb = ?', [status, awb]);
      await getDb().query(
        'INSERT INTO checkpoint_logs (awb, checkpoint_name, timestamp, agent, location) VALUES (?, ?, ?, ?, ?)',
        [awb, checkpoint.cp, checkpoint.time || new Date().toISOString(), checkpoint.agent, checkpoint.location]
      );
      if (status >= 5 && rows[0].consignee_address) {
        await sendMail(
          rows[0].consignee_address,
          `AEROFREIGHT — Shipment ${awb} Delivered`,
          `<h2>Delivery Alert</h2><p>Your shipment <strong>${awb}</strong> has been delivered.</p>`
        );
      }
      const [updated]: any = await getDb().query('SELECT * FROM shipments WHERE awb = ?', [awb]);
      const [logs]: any = await getDb().query('SELECT * FROM checkpoint_logs WHERE awb = ? ORDER BY created_at ASC', [awb]);
      res.json({ ...updated[0], checkpointLog: logs });
    } catch (e) {
      res.status(500).json({ error: 'Checkpoint update failed' });
    }
  });

  // POST /api/staff/login
  app.post('/api/staff/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    try {
      const [rows]: any = await getDb().query('SELECT * FROM staff WHERE email = ?', [email]);
      if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });
      const valid = await bcrypt.compare(password, rows[0].password_hash);
      if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
      const token = jwt.sign({ id: rows[0].id, email: rows[0].email, role: rows[0].role }, process.env.JWT_SECRET!, { expiresIn: '8h' });
      res.json({ token, name: rows[0].name, role: rows[0].role });
    } catch (e) {
      res.status(500).json({ error: 'Login failed' });
    }
  });

  // GET /api/stats
  app.get('/api/stats', async (_req, res) => {
    try {
      const [[{ total }]]: any = await getDb().query('SELECT COUNT(*) as total FROM shipments');
      const [[{ revenue }]]: any = await getDb().query("SELECT COALESCE(SUM(total_price),0) as revenue FROM shipments WHERE DATE(created_at) = CURDATE()");
      const [[{ delivered }]]: any = await getDb().query('SELECT COUNT(*) as delivered FROM shipments WHERE status >= 5');
      const [[{ exceptions }]]: any = await getDb().query('SELECT COUNT(*) as exceptions FROM shipments WHERE status = -1');
      res.json({
        totalShipments: total,
        revenueToday: Math.round(revenue),
        onTimeRate: total > 0 ? Math.round((delivered / total) * 100) : 0,
        activeExceptions: exceptions,
      });
    } catch (e) {
      res.status(500).json({ error: 'Stats fetch failed' });
    }
  });

  // ── Vite Middleware for development ─────────────────────────────────────────
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, "0.0.0.0", () => console.log(`AEROFREIGHT API → http://localhost:${PORT}`));
}

startServer();
