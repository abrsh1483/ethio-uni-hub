const fs = require("fs");
const path = require("path");

const adminPath = path.join(process.cwd(), "frontend", "src", "AdminDashboard.jsx");
if (fs.existsSync(adminPath)) {
  const lines = fs.readFileSync(adminPath, "utf8").split(/\r?\n/);
  lines.forEach((l, i) => {
    if (/assign|authority|register|staff/i.test(l)) {
      const s = Math.max(0, i - 4);
      const e = Math.min(lines.length - 1, i + 12);
      console.log(`=== AdminDashboard.jsx (${s + 1}..${e + 1}) ===`);
      for (let j = s; j <= e; j++) console.log(`${j + 1}: ${lines[j]}`);
    }
  });
}
