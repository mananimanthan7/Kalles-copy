const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Root@123",
  database: "kalles",
});

const blogs = [
  {
    title: "SPRING - SUMMER TRENDING 2025",
    author: "admin",
    category: "Fashion, Life Style",
    date: "Jul 16",
    image:
      "https://kalles-5.myshopify.com/cdn/shop/articles/1-7-1.jpg?v=1752720549&width=1920",
    excerpt:
      "Typography is the work of typesetters, composers, typographers, graphic designers, art directors, manga artists, comic book artists, graffiti artists, and now—anyone who arranges words, letters, numbers, and symbols for publication, display, or distribution—from clerical workers and newsletter writers to anyone self-publishing materials.",
  },
  {
    title: "THE EASIEST WAY TO BREAK OUT ON TOP",
    author: "admin",
    category: "Tech, Fashion, Life Style",
    date: "Jul 16",
    image:
      "https://kalles-5.myshopify.com/cdn/shop/articles/2-7-1_45af8fe8-7b6a-460c-b3b4-0766b8de92a9.jpg?v=1752720529&width=1920",
    excerpt:
      "Typography is the work of typesetters, composers, typographers, graphic designers, art directors, manga artists, comic book artists, graffiti artists, and now—anyone who arranges words, letters, numbers, and symbols for publication, display, or distribution—from clerical workers and newsletter writers to anyone self-publishing materials.",
  },
  {
    title: "STYLE FOR COUPLE IN WEEDING SEASON",
    author: "admin",
    category: "Fashion, Travel",
    date: "Jul 16",
    image:
      "https://kalles-5.myshopify.com/cdn/shop/articles/couple-7-1_6661d358-744a-4c05-b693-d80ece65bcd5.jpg?v=1752720506&width=1920",
    excerpt:
      "Typography is the work of typesetters, composers, typographers, graphic designers, art directors, manga artists, comic book artists, graffiti artists, and now—anyone who arranges words, letters, numbers, and symbols for publication, display, or distribution—from clerical workers and newsletter writers to anyone self-publishing materials.",
  },
  {
    title: "STYLE ADVICE ALL MEN SHOULD HEAR",
    author: "admin",
    category: "Fashion, Life Style",
    date: "May 10",
    image:
      "https://kalles-5.myshopify.com/cdn/shop/articles/2-7-1_45af8fe8-7b6a-460c-b3b4-0766b8de92a9.jpg?v=1752720529&width=1920",
    excerpt:
      "Typography is the work of typesetters, composers, typographers, graphic designers, art directors, manga artists, comic book artists, graffiti artists, and now—anyone who arranges words, letters, numbers, and symbols for publication, display, or distribution—from clerical workers and newsletter writers to anyone self-publishing materials.",
  },
  {
    title: "COOL SPRING STREET STYLE LOOKS",
    author: "admin",
    category: "Fashion, Life Style",
    date: "May 10",
    image:
      "https://kalles-5.myshopify.com/cdn/shop/articles/street-style-girl3-7-1.jpg?v=1717399460&width=1920",
    excerpt:
      "Typography is the work of typesetters, composers, typographers, graphic designers, art directors, manga artists, comic book artists, graffiti artists, and now—anyone who arranges words, letters, numbers, and symbols for publication, display, or distribution—from clerical workers and newsletter writers to anyone self-publishing materials.",
  },
  {
    title: "101 BEAUTY TIPS EVERY GIRL SHOULD KNOW",
    author: "admin",
    category: "Life Style, Travel",
    date: "May 10",
    image:
      "https://kalles-5.myshopify.com/cdn/shop/articles/young-woman-1149643_1920-7-1.jpg?v=1717399464&width=1920",
    excerpt:
      "Typography is the work of typesetters, composers, typographers, graphic designers, art directors, manga artists, comic book artists, graffiti artists, and now—anyone who arranges words, letters, numbers, and symbols for publication, display, or distribution—from clerical workers and newsletter writers to anyone self-publishing materials.",
  },
];

db.connect((err) => {
  if (err) {
    console.error("Database connection failed: " + err.stack);
    return;
  }
  console.log("Connected to database.");

  const createTableSql = `
    CREATE TABLE IF NOT EXISTS blogs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      author VARCHAR(100) DEFAULT 'admin',
      category VARCHAR(255),
      date VARCHAR(50),
      image VARCHAR(255),
      excerpt TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;

  db.query(createTableSql, (err) => {
    if (err) {
      console.error("Error creating table: ", err);
      db.end();
      return;
    }
    console.log("Blogs table ready.");

    const insertSql =
      "INSERT INTO blogs (title, author, category, date, image, excerpt) VALUES ?";
    const values = blogs.map((b) => [
      b.title,
      b.author,
      b.category,
      b.date,
      b.image,
      b.excerpt,
    ]);

    db.query(insertSql, [values], (err, result) => {
      if (err) {
        console.error("Error inserting data: ", err);
      } else {
        console.log(`Inserted ${result.affectedRows} blogs.`);
      }
      db.end();
      console.log("Done.");
    });
  });
});
