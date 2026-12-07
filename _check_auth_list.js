const fs = require("fs");
const path = require("path");

const srvPath = path.join(process.cwd(), "backend", "server.cjs");
if (fs.existsSync(srvPath)) {
  const srv = fs.readFileSync(srvPath, "utf8");
  const idx = srv.indexOf('"/api/staff/authorities"');
  if (idx !== -1) {
    console.log("=== server.cjs around /api/staff/authorities ===");
    console.log(srv.slice(Math.max(0, idx - 120), idx + 1200));
  }
}

const appPath = path.join(process.cwd(), "frontend", "src", "App.jsx");
if (fs.existsSync(appPath)) {
  const app = fs.readFileSync(appPath, "utf8");
  const aIdx = app.indexOf("refreshAllData");
  if (aIdx !== -1) {
    console.log("=== App.jsx around refreshAllData ===");
    console.log(app.slice(Math.max(0, aIdx - 100), aIdx + 1400));
  }
}
