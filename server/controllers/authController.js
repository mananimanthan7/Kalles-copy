const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const logActivity = async (userName, userEmail, action, details, req) => {
  try {
    const ip = req.headers["x-forwarded-for"] || req.connection.remoteAddress;
    const device = req.headers["user-agent"] || "Unknown";
    const status = "Success"; // Assuming success for now

    await db
      .promise()
      .query(
        "INSERT INTO user_activities (user_name, user_email, action, details, device, ip, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())",
        [userName, userEmail, action, details, device, ip, status],
      );
  } catch (err) {
    console.error("Error logging activity:", err);
  }
};

exports.register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    // Check if user already exists
    const [existingUser] = await db
      .promise()
      .query("SELECT * FROM users WHERE email = ?", [email]);

    if (existingUser.length > 0) {
      return res
        .status(409)
        .json({ message: "User with this email already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const [result] = await db
      .promise()
      .query(
        "INSERT INTO users (name, email, password, status, created_at, updated_at) VALUES (?, ?, ?, ?, NOW(), NOW())",
        [name, email, hashedPassword, 1],
      );

    // Log Activity
    await logActivity(name, email, "Registration", "New user registered", req);

    // Create Notification
    try {
      await db
        .promise()
        .query(
          "INSERT INTO notifications (message, type, created_at) VALUES (?, ?, NOW())",
          [`New user registered: ${name} (${email})`, "info"],
        );
    } catch (notifErr) {
      console.error("Error creating notification:", notifErr);
    }

    // Generate token for auto-login
    const token = jwt.sign({ id: result.insertId }, "secretkey", {
      expiresIn: "24h",
    });

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: result.insertId,
        name,
        email,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    // Check if user exists
    const [users] = await db
      .promise()
      .query("SELECT * FROM users WHERE email = ?", [email]);

    if (users.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const user = users[0];

    // Check if user is active
    if (user.status !== 1) {
      return res
        .status(403)
        .json({ message: "Account is inactive. Please contact support." });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Generate token
    const token = jwt.sign({ id: user.id }, "secretkey", { expiresIn: "24h" });

    // Log Activity
    await logActivity(user.name, user.email, "Login", "User logged in", req);

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.logout = async (req, res) => {
  const { name, email } = req.body;

  try {
    if (name && email) {
      await logActivity(name, email, "Logout", "User logged out", req);
    }
    res.json({ message: "Logged out successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error during logout" });
  }
};
