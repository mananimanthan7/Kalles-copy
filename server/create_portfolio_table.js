const db = require("./config/db");

const createTableQuery = `
  CREATE TABLE IF NOT EXISTS portfolio (
    id INT AUTO_INCREMENT PRIMARY KEY,
    img TEXT,
    name VARCHAR(255),
    created_by VARCHAR(255),
    date DATE,
    description TEXT,
    collection TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`;

db.query(createTableQuery, (err, result) => {
  if (err) {
    console.error("Error creating table:", err);
  } else {
    console.log("Portfolio table created or already exists.");
  }
  db.end();
});
