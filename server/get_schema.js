const db = require("./config/db");
db.query("DESCRIBE orders", (err, res) => {
  if (err) throw err;
  console.log("ORDERS SCHEMA:", JSON.stringify(res, null, 2));
  db.query("DESCRIBE order_items", (err, res2) => {
    if (err) throw err;
    console.log("ORDER_ITEMS SCHEMA:", JSON.stringify(res2, null, 2));
    process.exit();
  });
});
