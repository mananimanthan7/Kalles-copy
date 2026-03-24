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

  db.query(
    "SELECT id, name FROM categories WHERE name LIKE '%Best%' OR name LIKE '%Seller%'",
    (err, catResults) => {
      if (err) console.error(err);
      console.log("Categories:", catResults);

      db.query("SHOW COLUMNS FROM products", (err, cols) => {
        if (err) console.error(err);
        else {
          const names = cols.map((c) => c.Field);
          console.log("Product Columns:", names);
          if (
            names.includes("is_best_seller") ||
            names.includes("is_bestseller")
          ) {
            const colName = names.includes("is_best_seller")
              ? "is_best_seller"
              : "is_bestseller";
            db.query(
              `SELECT id, name FROM products WHERE ${colName} = 1 LIMIT 5`,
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
