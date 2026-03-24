const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = express();
const db = require("./config/db");
const productRoutes = require("./routes/productsRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const contactRoutes = require("./routes/contactRoutes");
const portfolioRoutes = require("./routes/portfolioRoutes");
const blogRoutes = require("./routes/blogRoutes");

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api", contactRoutes);
app.use("/api/portfolio", portfolioRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/orders", require("./routes/orderRoutes"));

// Test API
app.get("/users", (req, res) => {
  db.query("SELECT * FROM users WHERE status = 1", (err, result) => {
    if (err) res.send(err);
    else res.json(result);
  });
});

app.get("/dashboard-stats", async (req, res) => {
  try {
    const query = (sql) => {
      return new Promise((resolve, reject) => {
        db.query(sql, (err, result) => {
          if (err) reject(err);
          else resolve(result);
        });
      });
    };

    const [
      users,
      products,
      categories,
      messages,
      portfolio,
      orders,
      recentOrders,
      salesTrend,
      topProducts,
      lowStockProducts,
    ] = await Promise.all([
      query("SELECT COUNT(*) as count FROM users WHERE status = 1"),
      query("SELECT COUNT(*) as count FROM products WHERE status != 0"),
      query("SELECT COUNT(*) as count FROM categories WHERE status = 1"),
      query(
        "SELECT COUNT(*) as count FROM contact_messages WHERE is_deleted = 0",
      ),
      query("SELECT COUNT(*) as count FROM portfolio"),
      query("SELECT COUNT(*) as count FROM orders"),
      query(
        "SELECT id, customer_name, status, total_amount, created_at FROM orders ORDER BY created_at DESC LIMIT 5",
      ),
      query(`
        SELECT DATE_FORMAT(created_at, '%Y-%m-%d') as date, SUM(total_amount) as revenue 
        FROM orders 
        WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
        GROUP BY DATE_FORMAT(created_at, '%Y-%m-%d')
        ORDER BY date ASC
      `),
      query(`
        SELECT p.name, SUM(oi.quantity) as total_sold, p.image1
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        GROUP BY oi.product_id
        ORDER BY total_sold DESC
        LIMIT 5
      `),
      query(
        "SELECT id, name, stock, image1 FROM products WHERE stock < 10 AND status != 0 ORDER BY stock ASC LIMIT 5",
      ),
    ]);

    res.json({
      totalUsers: users[0].count,
      totalProducts: products[0].count,
      totalCategories: categories[0].count,
      totalMessages: messages[0].count,
      totalPortfolio: portfolio[0].count,
      totalOrders: orders[0].count,
      recentOrders: recentOrders,
      salesTrend: salesTrend,
      topProducts: topProducts,
      lowStockProducts: lowStockProducts,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching dashboard stats");
  }
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});

app.post("/admin/login", (req, res) => {
  const { email, password } = req.body;

  db.query(
    "SELECT * FROM admins WHERE email=? AND status=1",
    [email],
    async (err, result) => {
      if (err) return res.send(err);

      if (result.length === 0) return res.status(401).send("Admin not found");

      const admin = result[0];

      // temporary plain password check
      if (password !== admin.password)
        return res.status(401).send("Wrong password");

      const token = jwt.sign({ id: admin.id }, "secretkey", {
        expiresIn: "8h",
      });

      res.json({
        token,
        adminId: admin.id,
        name: admin.name,
      });
    },
  );
});

app.delete("/users/:id", (req, res) => {
  const id = req.params.id;

  db.query(
    "UPDATE users SET status = 0, updated_by = ? WHERE id = ?",
    [1, id],
    (err) => {
      if (err) return res.send(err);

      res.send("User deactivated");
    },
  );
});

app.put("/users/:id", (req, res) => {
  const id = req.params.id;
  const { name, email } = req.body;

  const sql = `
    UPDATE users
    SET name=?, email=?, updated_by=?
    WHERE id=?
  `;

  db.query(sql, [name, email, 1, id], (err) => {
    if (err) return res.send(err);

    res.send("User updated");
  });
});

app.put("/users/:id/status", (req, res) => {
  const id = req.params.id;
  const { status } = req.body;

  const sql = "UPDATE users SET status = ? WHERE id = ?";
  db.query(sql, [status, id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).send("Error updating status");
    }
    res.send("User status updated");
  });
});

app.get("/user-activities", (req, res) => {
  db.query(
    "SELECT * FROM user_activities ORDER BY created_at DESC",
    (err, result) => {
      if (err) res.status(500).send(err);
      else res.json(result);
    },
  );
});

app.delete("/user-activities/:id", (req, res) => {
  const id = req.params.id;
  db.query("DELETE FROM user_activities WHERE id = ?", [id], (err, result) => {
    if (err) {
      console.error(err);
      res.status(500).send("Error deleting activity");
    } else {
      res.send("Activity deleted");
    }
  });
});
