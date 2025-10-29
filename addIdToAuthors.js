// addIdToAuthors.js
const fs = require("fs");

const data = JSON.parse(fs.readFileSync("authorsData.json", "utf8"));
const updated = data.map((author, index) => ({
  id: index + 1,
  ...author
}));

fs.writeFileSync("authorsData.json", JSON.stringify(updated, null, 2));
console.log("✅ Added 'id' to all authors!");
