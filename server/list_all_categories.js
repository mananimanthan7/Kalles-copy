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

  db.query("SELECT id, name FROM categories", (err, res) => {
    if (err) console.error(err);
    res.forEach((r) => console.log(`${r.id}: ${r.name}`));
    db.end();
  });
});
