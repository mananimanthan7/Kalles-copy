const db = require("./config/db");
const sql =
  "ALTER TABLE order_items ADD COLUMN product_image VARCHAR(255) AFTER product_name";

db.query(sql, (err, res) => {
  if (err) {
    console.error("Error adding column:", err);
    process.exit(1);
  }
  console.log("Column 'product_image' added successfully to 'order_items'");
  process.exit(0);
});
