const fs = require("fs");
const path = require("path");
const p = path.join(process.cwd(), "frontend", "src", "HeadDashboard.jsx");
const lines = fs.readFileSync(p, "utf8").split(/\r?\n/);
console.log("TOTAL LINES:", lines.length);
console.log("=== Lines 1..150 ===");
for (let i = 0; i < Math.min(lines.length, 150); i++) {
  console.log(`${i + 1}: ${lines[i]}`);
}
console.log("=== Lines 875..end ===");
for (let i = 874; i < lines.length; i++) {
  console.log(`${i + 1}: ${lines[i]}`);
}
