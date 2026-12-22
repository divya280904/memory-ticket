import express from "express";
import cors from "cors";
import { db } from "./config/firebase";
import ticketRoutes from "./routes/ticketRoutes";
import userRoutes from "./routes/userRoutes";
import templateRoutes from "./routes/templateRoutes";
import aiRoutes from "./routes/aiRoutes";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "Memory Ticket backend is running 🚀",
  });
});

app.get("/api/firebase-test", async (_req, res) => {
  try {
    const snapshot = await db.collection("tickets").limit(1).get();

    res.json({
      success: true,
      message: "Firebase connected successfully 🔥",
      documentsFound: snapshot.size,
    });
  } catch (error) {
    console.error("Firebase test error:", error);

    res.status(500).json({
      success: false,
      message: "Firebase connection failed",
    });
  }
});

app.use("/api/tickets", ticketRoutes);
app.use("/api/users", userRoutes);
app.use("/api/templates", templateRoutes);
app.use("/api/ai", aiRoutes);

export default app;
