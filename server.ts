import express from "express";
import path from "path";
import cors from "cors";
import Database from "better-sqlite3";
import { createServer as createViteServer } from "vite";

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.use(cors());

  // Set up SQLite Database
  const db = new Database("app.db");
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = OFF");

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      password TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id INTEGER,
      plan_name TEXT,
      price REAL,
      duration TEXT,
      status TEXT DEFAULT 'Pending',
      admin_message_or_key TEXT,
      transaction_id TEXT,
      customer_name TEXT,
      phone TEXT,
      device_type TEXT,
      screenshot TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
  
  // Migration: Add missing columns if they don't exist
  const columnsToAdd = [
    { name: "transaction_id", type: "TEXT" },
    { name: "customer_name", type: "TEXT" },
    { name: "phone", type: "TEXT" },
    { name: "device_type", type: "TEXT" },
    { name: "screenshot", type: "TEXT" }
  ];

  for (const col of columnsToAdd) {
    try {
      db.prepare(`ALTER TABLE orders ADD COLUMN ${col.name} ${col.type}`).run();
    } catch (err: any) {
      // Ignore error if column already exists
    }
  }

  const userColumnsToAdd = [
    { name: "google_id", type: "TEXT" },
    { name: "email", type: "TEXT" }
  ];

  for (const col of userColumnsToAdd) {
    try {
      db.prepare(`ALTER TABLE users ADD COLUMN ${col.name} ${col.type}`).run();
    } catch (err: any) {
      // Ignore error if column already exists
    }
  }

  // Auth endpoints (Mocked since Firebase was declined, no real secure hash for prototype demo)
  app.post("/api/auth/register", (req, res) => {
    const { username, password } = req.body;
    try {
      const stmt = db.prepare("INSERT INTO users (username, password) VALUES (?, ?)");
      const info = stmt.run(username, password);
      res.json({ success: true, userId: info.lastInsertRowid, username });
    } catch (err: any) {
      if (err.message.includes("UNIQUE constraint failed")) {
        res.status(400).json({ error: "Username already exists" });
      } else {
        res.status(500).json({ error: err.message });
      }
    }
  });

  app.post("/api/auth/login", (req, res) => {
    const { username, password } = req.body;
    const stmt = db.prepare("SELECT * FROM users WHERE username = ? AND password = ?");
    const user = stmt.get(username, password) as any;
    
    if (user) {
      res.json({ success: true, userId: user.id, username: user.username });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // Orders endpoints
  app.post("/api/orders", (req, res) => {
    console.log("POST /api/orders request received");
    const { orderId, userId, planName, price, duration, utrId, accountName, phoneNumber, deviceType, paymentScreenshot } = req.body;
    
    if (paymentScreenshot) {
      console.log(`Screenshot received, size: ${Math.round(paymentScreenshot.length / 1024)} KB`);
    } else {
      console.log("No screenshot received");
    }

    if (!userId) {
      return res.status(400).json({ success: false, error: "User ID is required" });
    }
    try {
      const stmt = db.prepare(`
        INSERT INTO orders (id, user_id, plan_name, price, duration, transaction_id, customer_name, phone, device_type, screenshot)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      stmt.run(orderId, userId, planName, price, duration, utrId, accountName, phoneNumber, deviceType, paymentScreenshot);
      res.json({ success: true, orderId });
    } catch (err: any) {
      console.error("Order creation error:", err);
      res.status(500).json({ success: false, error: err.message || "Database insertion failed" });
    }
  });

  app.get("/api/orders/:userId", (req, res) => {
    const { userId } = req.params;
    if (!userId || userId === "undefined") {
      return res.json({ success: true, orders: [] });
    }
    try {
      const stmt = db.prepare(`
        SELECT 
          id, user_id as userId, plan_name as planName, price, duration, 
          status, admin_message_or_key as adminMessageOrKey, transaction_id as utrId, 
          customer_name as accountName, phone as phoneNumber, device_type as deviceType, screenshot as paymentScreenshot, created_at as createdAt 
        FROM orders 
        WHERE user_id = ? 
        ORDER BY created_at DESC
      `);
      const orders = stmt.all(userId);
      res.json({ success: true, orders });
    } catch (err: any) {
      console.error("Fetch orders error:", err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Admin endpoints
  app.get("/api/admin/users", (req, res) => {
    try {
      const stmt = db.prepare("SELECT id as userId, username, created_at as createdAt FROM users ORDER BY created_at DESC");
      const users = stmt.all();
      res.json({ success: true, users });
    } catch (err: any) {
      console.error("Fetch admin users error:", err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get("/api/admin/orders", (req, res) => {
    try {
      // Include username with the order
      const stmt = db.prepare(`
        SELECT 
          orders.id, orders.user_id as userId, orders.plan_name as planName, 
          orders.price, orders.duration, orders.status, orders.admin_message_or_key as adminMessageOrKey, 
          orders.transaction_id as utrId, orders.customer_name as accountName, 
          orders.phone as phoneNumber, orders.device_type as deviceType, orders.screenshot as paymentScreenshot, orders.created_at as createdAt, users.username 
        FROM orders 
        LEFT JOIN users ON orders.user_id = users.id 
        ORDER BY orders.created_at DESC
      `);
      const orders = stmt.all();
      res.json({ success: true, orders });
    } catch (err: any) {
      console.error("Fetch admin orders error:", err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post("/api/admin/orders/update-status", (req, res) => {
    const { orderId, newStatus, adminMessage } = req.body;
    try {
      const stmt = db.prepare("UPDATE orders SET status = ?, admin_message_or_key = ? WHERE id = ?");
      stmt.run(newStatus, adminMessage, orderId);
      res.json({ success: true });
    } catch (err: any) {
      console.error("Order update error:", err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post("/api/admin/orders/:orderId/approve", (req, res) => {
    const { orderId } = req.params;
    const { adminMessageOrKey } = req.body;
    try {
      const stmt = db.prepare("UPDATE orders SET status = 'Approved', admin_message_or_key = ? WHERE id = ?");
      stmt.run(adminMessageOrKey, orderId);
      res.json({ success: true });
    } catch (err: any) {
      console.error("Order approval error:", err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post("/api/admin/orders/:orderId/reject", (req, res) => {
    const { orderId } = req.params;
    const { adminMessageOrKey } = req.body;
    try {
      const stmt = db.prepare("UPDATE orders SET status = 'Rejected', admin_message_or_key = ? WHERE id = ?");
      stmt.run(adminMessageOrKey || "Payment rejected", orderId);
      res.json({ success: true });
    } catch (err: any) {
      console.error("Order rejection error:", err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Tracking API
  app.post('/api/track-order', (req, res) => {
    try {
      const { orderId, phone } = req.body;

      if (!orderId || !phone) {
        return res.status(400).json({ error: "Order ID aur Phone number dono zaroori hain!" });
      }

      // Database se query (Using phone column and plan_name column)
      const userOrder = db.prepare("SELECT * FROM orders WHERE id = ? AND phone = ?").get(orderId, phone) as any;

      if (!userOrder) {
        return res.status(404).json({ error: "Order nahi mila! Sahi details dalein." });
      }

      // Case-insensitive status check
      const isApproved = userOrder.status && userOrder.status.toLowerCase() === 'approved';

      // Sirf isi user ko iska status aur key bhejenge
      res.json({
        status: userOrder.status,
        product: userOrder.plan_name,
        key: isApproved ? userOrder.admin_message_or_key : 'Pending Admin Approval...'
      });

    } catch (error) {
      console.error("Tracking Error:", error);
      res.status(500).json({ error: "Server mein kuch dikkat aa gayi hai." });
    }
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ success: true, status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Global error handler
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error("Global Error Handler:", err);
    res.status(500).json({ success: false, error: "Internal Server Error" });
  });

  db.exec(`
    UPDATE orders SET status = 'Pending' WHERE status = 'Pending Verification';
  `);

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
