const fs = require("fs");
const path = require("path");
const p = path.join(process.cwd(), "frontend", "src", "HeadDashboard.jsx");
const lines = fs.readFileSync(p, "utf8").split(/\r?\n/);

console.log("=== Lines 865..975 ===");
for (let i = 864; i < Math.min(lines.length, 975); i++) {
  console.log(`${i + 1}: ${lines[i]}`);
}
