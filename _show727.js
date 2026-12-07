const fs = require("fs");
const path = require("path");
const p = path.join(process.cwd(), "frontend", "src", "HeadDashboard.jsx");
const lines = fs.readFileSync(p, "utf8").split(/\r?\n/);
for (let i = 724; i < Math.min(lines.length, 770); i++) {
  console.log(`${i + 1}: ${lines[i]}`);
}
