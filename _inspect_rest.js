const fs = require("fs");
const path = require("path");
const p = path.join(process.cwd(), "frontend", "src", "HeadDashboard.jsx");
const lines = fs.readFileSync(p, "utf8").split(/\r?\n/);

console.log("=== Handlers & APIs (151..726) ===");
for (let i = 150; i < Math.min(lines.length, 726); i++) {
  const l = lines[i];
  if (
    l.includes("const handle") ||
    l.includes("async function") ||
    l.includes("headFetch(") ||
    l.includes("/api/") ||
    l.includes("`/api") ||
    l.includes("activeHeadAction")
  ) {
    console.log(`${i + 1}: ${l}`);
  }
}

console.log("=== Around 868..880 ===");
for (let i = 867; i < Math.min(lines.length, 880); i++) {
  console.log(`${i + 1}: ${lines[i]}`);
}

console.log("=== Tail (1055..end) ===");
for (let i = 1054; i < lines.length; i++) {
  console.log(`${i + 1}: ${lines[i]}`);
}
