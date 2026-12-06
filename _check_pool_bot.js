const fs = require("fs");
for (const file of ["backend/server.cjs", "server.cjs", "backend/telegramBot.cjs"]) {
  if (!fs.existsSync(file)) continue;
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (/createPool|pool\s*=|Telegram Bot|startBot|launch\(/i.test(line)) {
      const s = Math.max(0, idx - 3);
      const e = Math.min(lines.length - 1, idx + 12);
      console.log(`=== ${file} (${s + 1}..${e + 1}) ===`);
      for (let i = s; i <= e; i++) console.log(`${i + 1}: ${lines[i]}`);
    }
  });
}
