const http = require("http");
const fs = require("fs");

http
  .get("http://localhost:5000/api/categories", (resp) => {
    let data = "";

    // A chunk of data has been received.
    resp.on("data", (chunk) => {
      data += chunk;
    });

    // The whole response has been received. Write strictly to a file.
    resp.on("end", () => {
      fs.writeFileSync("verification_output.json", data);
      console.log("Data written to verification_output.json");
    });
  })
  .on("error", (err) => {
    console.log("Error: " + err.message);
  });
