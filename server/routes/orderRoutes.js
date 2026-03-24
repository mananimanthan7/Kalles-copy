const express = require("express");
const router = express.Router();
const db = require("../config/db");

// Get all orders with customer info
router.get("/", (req, res) => {
  const sql = `
    SELECT * FROM orders 
    ORDER BY created_at DESC
  `;
  db.query(sql, (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).send("Error fetching orders");
    }
    res.json(result);
  });
});

// Get specific order items
router.get("/:id/items", (req, res) => {
  const orderId = req.params.id;
  const sql = `
    SELECT oi.*, p.image1 AS fallback_image 
    FROM order_items oi
    LEFT JOIN products p ON oi.product_id = p.id
    WHERE oi.order_id = ?
  `;
  db.query(sql, [orderId], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).send("Error fetching order items");
    }
    res.json(result);
  });
});

// Update order status
router.put("/:id/status", (req, res) => {
  const orderId = req.params.id;
  const { status } = req.body;
  const sql = "UPDATE orders SET status = ? WHERE id = ?";
  db.query(sql, [status, orderId], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).send("Error updating order status");
    }
    res.send("Order status updated");
  });
});

// Create new order
router.post("/", (req, res) => {
  const {
    customer_name,
    customer_email,
    customer_phone,
    shipping_address,
    city,
    state,
    zip_code,
    country,
    total_amount,
    items,
  } = req.body;

  db.beginTransaction((err) => {
    if (err) {
      console.error(err);
      return res.status(500).send("Transaction Error");
    }

    const orderSql = `
      INSERT INTO orders 
      (customer_name, customer_email, customer_phone, shipping_address, city, state, zip_code, country, total_amount, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')
    `;

    db.query(
      orderSql,
      [
        customer_name,
        customer_email,
        customer_phone,
        shipping_address,
        city,
        state,
        zip_code,
        country,
        total_amount,
      ],
      (err, result) => {
        if (err) {
          return db.rollback(() => {
            console.error(err);
            res.status(500).send("Error creating order");
          });
        }

        const orderId = result.insertId;
        const itemSql = `
          INSERT INTO order_items 
          (order_id, product_id, product_name, product_image, quantity, price, selected_size)
          VALUES ?
        `;

        const itemValues = items.map((item) => [
          orderId,
          item.id,
          item.name,
          item.image,
          item.quantity,
          item.price,
          item.selectedSize,
        ]);

        db.query(itemSql, [itemValues], (err) => {
          if (err) {
            return db.rollback(() => {
              console.error(err);
              res.status(500).send("Error creating order items");
            });
          }

          // Reduce stock for each item
          const stockUpdatePromises = items.map((item) => {
            return new Promise((resolve, reject) => {
              const updateStockSql =
                "UPDATE products SET stock = stock - ? WHERE id = ?";
              db.query(
                updateStockSql,
                [item.quantity, item.id],
                (err, result) => {
                  if (err) reject(err);
                  else resolve(result);
                },
              );
            });
          });

          Promise.all(stockUpdatePromises)
            .then(() => {
              db.commit((err) => {
                if (err) {
                  return db.rollback(() => {
                    console.error(err);
                    res.status(500).send("Commit Error");
                  });
                }
                res.status(201).json({ success: true, orderId });
              });
            })
            .catch((stockErr) => {
              return db.rollback(() => {
                console.error("Stock Update Error:", stockErr);
                res.status(500).send("Error updating product stock");
              });
            });
        });
      },
    );
  });
});

module.exports = router;
