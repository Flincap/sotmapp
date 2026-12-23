// PM2 apps on the church server. Nginx forwards to these ports (deploy/nginx.conf).
const path = require("path");

module.exports = {
  apps: [
    {
      name: "sotm-api",
      cwd: path.join(__dirname, "api"),
      script: "dist/src/main.js",
      env: { NODE_ENV: "production", PORT: "3001" },
    },
    {
      name: "sotm-admin",
      cwd: path.join(__dirname, "admin"),
      script: "node_modules/next/dist/bin/next",
      args: "start -H 127.0.0.1 -p 3002",
      env: { NODE_ENV: "production" },
    },
  ],
};
