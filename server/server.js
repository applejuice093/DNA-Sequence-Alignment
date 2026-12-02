const http = require("http");
const mongoose = require("mongoose");
require("dotenv").config();

const { createApp, HEALTH_MESSAGE } = require("./app");

const PORT = process.env.PORT === undefined || process.env.PORT === "" ? 5000 : Number(process.env.PORT);
const MONGO_URI = process.env.MONGO_URI;

// Fail fast on bad config with a one-line message instead of a stack trace.
if (!MONGO_URI) {
  console.error("MONGO_URI is missing. Copy server/.env.example to server/.env and set it.");
  process.exit(1);
}
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  console.error(`PORT must be an integer from 1 to 65535 (got "${process.env.PORT}").`);
  process.exit(1);
}

const app = createApp();

/**
 * When the port is taken, ask whoever owns it for GET /. If it answers with our
 * health message, another copy of this API is already running and we can exit
 * cleanly instead of failing (common when `npm run dev` is started twice).
 */
function checkExistingApi(port) {
  return new Promise((resolve) => {
    const req = http.get(`http://127.0.0.1:${port}/`, (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (chunk) => {
        body += chunk;
      });
      res.on("end", () => {
        resolve(body.includes(HEALTH_MESSAGE));
      });
    });

    req.on("error", () => resolve(false));
    req.setTimeout(1000, () => {
      req.destroy();
      resolve(false);
    });
  });
}

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    const server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
    // Ctrl+C or `npm run stop` (SIGTERM): stop accepting requests and
    // close the MongoDB connection instead of dropping it mid-write.
    const shutdown = (signal) => {
      console.log(`${signal} received, shutting down.`);
      server.close(async () => {
        await mongoose.disconnect();
        process.exit(0);
      });
      // Don't hang forever on keep-alive connections.
      setTimeout(() => process.exit(0), 3000).unref();
    };
    process.once("SIGINT", () => shutdown("SIGINT"));
    process.once("SIGTERM", () => shutdown("SIGTERM"));
    server.on("error", async (error) => {
      if (error.code === "EADDRINUSE") {
        const existingApiIsHealthy = await checkExistingApi(PORT);
        if (existingApiIsHealthy) {
          console.warn(`Port ${PORT} is already running SequenceDP API. Reusing the existing server.`);
          await mongoose.disconnect();
          process.exit(0);
        }
        console.error(`Port ${PORT} is already in use by another application.`);
        await mongoose.disconnect();
        process.exit(1);
      }
      console.error("Server startup error:", error.message);
      process.exit(1);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  });
