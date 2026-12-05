
import { env } from "./config/env.js";
import { serve } from "@hono/node-server";
import app from "./app.js";
import { prisma } from "./config/db.js";

const port = env.PORT;

const server = serve(
  {
    fetch: app.fetch,
    port
  },
  (info) => {
    console.log(
      `Server running at http://localhost:${info.port}`
    );

    console.log(`Environment: ${env.NODE_ENV}`);
  }
);

let isShuttingDown = false;

const shutdown = async (signal: string) => {
  if (isShuttingDown) return;

  isShuttingDown = true;

  console.log(`${signal} received. Shutting down...`);

  server.close(async () => {
    try {
      await prisma.$disconnect();

      console.log("Database disconnected.");
      console.log("Server shut down successfully.");

      process.exit(0);
    } catch (error) {
      console.error("Shutdown error:", error);
      process.exit(1);
    }
  });
};

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});
