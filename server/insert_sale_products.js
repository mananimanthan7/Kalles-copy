const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Root@123",
  database: "kalles",
});

const products = [
  {
    name: "Premium Cotton T-Shirt",
    price: 248.0,
    oldPrice: 350.0,
    images: [
      "https://kalles-5.myshopify.com/cdn/shop/files/361349-217-2_c9d91a63-b4f5-4bc4-b5e5-ab06a6c4ca63.jpg?v=1720487249&width=533",
      "https://kalles-5.myshopify.com/cdn/shop/files/361349-216-2_3f0665b7-826e-4d69-a9cf-31a63277ce15.jpg?v=1720487249&width=940",
    ],
    categories: [23, 20], // Men, Fashion
  },
  {
    name: "Acennan Ruby Earrings",
    price: 3368.0,
    oldPrice: 3391.0,
    images: [
      "https://kalles-5.myshopify.com/cdn/shop/files/Earrings-Acennan.jpg?v=1717404261&width=940",
      "https://kalles-5.myshopify.com/cdn/shop/files/Earrings-Acennan-2.jpg?v=1717404261&width=990",
    ],
    categories: [1, 27], // Accessories, Women
  },
  {
    name: "Classic Leather Bag",
    price: 57.0,
    oldPrice: 75.0,
    images: [
      "https://kalles-5.myshopify.com/cdn/shop/files/product-24.jpg?v=1753410407&width=720",
      "https://kalles-5.myshopify.com/cdn/shop/files/product-25.jpg?v=1753410407&width=720",
    ],
    categories: [4, 1], // Bags, Accessories
  },
  {
    name: "Fashion Dress",
    price: 1083.0,
    images: [
      "https://kalles-5.myshopify.com/cdn/shop/files/20_a228cf39-328a-4316-9cb8-43012541a698.jpg?v=1717404055&width=720",
      "https://kalles-5.myshopify.com/cdn/shop/files/4_25b62db1-68e1-4c31-b72a-060b57e11f68.jpg?v=1717404055&width=720",
    ],
    categories: [19, 27], // Dress, Women
  },
  {
    name: "Summer Cotton Tee",
    price: 120.0,
    oldPrice: 150.0,
    images: [
      "https://kalles-5.myshopify.com/cdn/shop/files/product-45.jpg?v=1717402725&width=720",
      "https://kalles-5.myshopify.com/cdn/shop/files/product-46.jpg?v=1717402725&width=720",
    ],
    categories: [27, 20], // Women, Fashion
  },
  {
    name: "Blue Denim Jacket",
    price: 450.0,
    images: [
      "https://kalles-5.myshopify.com/cdn/shop/files/69957116_041_b.jpg?v=1747129694&width=940",
      "https://kalles-5.myshopify.com/cdn/shop/files/69957116_041_d.jpg?v=1747129694&width=940",
    ],
    categories: [20, 23], // Fashion, Men
  },
  {
    name: "Stylish White Sneakers",
    price: 890.0,
    images: [
      "https://kalles-5.myshopify.com/cdn/shop/files/ezgif.com-webp-to-jpg_1.jpg?v=1717403734&width=720",
      "https://kalles-5.myshopify.com/cdn/shop/files/ezgif.com-webp-to-jpg_e77ecbaa-4aa5-41b7-ba2f-f057f4ae6aa7.jpg?v=1717403734&width=720",
    ],
    categories: [22, 23], // Footwear, Men
  },
  {
    name: "Winter Warm Jacket",
    price: 1250.0,
    images: [
      "https://kalles-5.myshopify.com/cdn/shop/files/jacket.jpg?v=1717403710&width=823",
      "https://kalles-5.myshopify.com/cdn/shop/files/jacket-2.jpg?v=1717403710&width=720",
    ],
    categories: [20, 23], // Fashion, Men
  },
  {
    name: "Casual Short Sleeve",
    price: 248.0,
    images: [
      "https://kalles-5.myshopify.com/cdn/shop/files/eberj4183019d5e_q1_2-0_4e036e1e-79fe-4129-958e-9a1a2698ce6a.jpg?v=1717404543&width=360",
      "https://kalles-5.myshopify.com/cdn/shop/files/eberj4183019d5e_q3_2-0_d06f4236-5147-48d3-83dd-13a55d4f57f7.jpg?v=1717404543&width=360",
    ],
    categories: [23, 20], // Men, Fashion
  },
];

db.connect(async (err) => {
  if (err) {
    console.error("Database connection failed: " + err.stack);
    return;
  }
  console.log("Connected to database.");

  for (const product of products) {
    const discountPercent = product.oldPrice
      ? Math.round(
          ((product.oldPrice - product.price) / product.oldPrice) * 100,
        )
      : 0;

    const productSql = `
      INSERT INTO products (name, price, stock, discount_percent, image1, image2, image3, image4, image5)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const productValues = [
      product.name,
      product.price,
      100, // stock
      discountPercent,
      product.images[0] || null,
      product.images[1] || null,
      product.images[2] || null,
      product.images[3] || null,
      product.images[4] || null,
    ];

    try {
      const [result] = await db.promise().query(productSql, productValues);
      const productId = result.insertId;
      console.log(`Inserted product: ${product.name} (ID: ${productId})`);

      for (const catId of product.categories) {
        const catSql =
          "INSERT INTO product_categories (product_id, category_id) VALUES (?, ?)";
        await db.promise().query(catSql, [productId, catId]);
        console.log(`  Linked to category ID: ${catId}`);
      }
    } catch (error) {
      console.error(`Error inserting ${product.name}: `, error);
    }
  }

  db.end();
  console.log("Done.");
});
