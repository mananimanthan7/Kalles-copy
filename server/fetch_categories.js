const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Root@123",
  database: "kalles",
});

db.connect((err) => {
  if (err) {
    console.log(err);
    process.exit(1);
  }

  // Search for Best Seller category
  db.query(
    "SELECT id, name FROM categories WHERE name LIKE '%best%' OR name LIKE '%seller%'",
    (err, catResults) => {
      if (err) console.error(err);
      else console.log("Matching Categories:", catResults);

      // Check product columns
      db.query("SHOW COLUMNS FROM products", (err, productCols) => {
        if (err) console.error(err);
        else {
          const fieldNames = productCols.map((c) => c.Field);
          console.log("Product Columns:", fieldNames);

          const hasBestSeller = fieldNames.includes("is_best_seller");
          if (hasBestSeller) {
            db.query(
              "SELECT id, name FROM products WHERE is_best_seller = 1 LIMIT 5",
              (err, prodRes) => {
                console.log("Best Seller Products:", prodRes);
                db.end();
              },
            );
          } else {
            db.end();
          }
        }
      });
    },
  );
});
