const http = require("http");
const fs = require("fs");

console.log("Starting fetch...");

const req = http.get("http://localhost:5000/api/categories", (resp) => {
  let data = "";

  resp.on("data", (chunk) => {
    data += chunk;
  });

  resp.on("end", () => {
    console.log("Response received length:", data.length);
    fs.writeFileSync("debug_output.txt", data, "utf8");
    console.log("Data written to debug_output.txt");
    process.exit(0);
  });
});

req.on("error", (err) => {
  console.log("Error: " + err.message);
  fs.writeFileSync("debug_output.txt", "Error: " + err.message, "utf8");
  process.exit(1);
});

// Timeout after 5 seconds
setTimeout(() => {
  console.log("Timeout");
  fs.writeFileSync("debug_output.txt", "Timeout", "utf8");
  process.exit(1);
}, 5000);
