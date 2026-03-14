import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // API routes
  app.use(express.json());

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Event Ingestion Endpoint
  app.post("/api/events", async (req, res) => {
    const { user_id, campaign_id, stage_id, metadata } = req.body;

    if (!user_id || !campaign_id || !stage_id) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // In a real app, we'd use Firebase Admin SDK here. 
    // For this prototype, we'll assume the client or a service account handles it.
    // Since we can't easily use Admin SDK without a service account key, 
    // we'll just log it for now or provide a success response.
    console.log(`Event ingested: User ${user_id} reached Stage ${stage_id} in Campaign ${campaign_id}`);
    
    res.json({ status: "success", event_id: Math.random().toString(36).substring(7) });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
