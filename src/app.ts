import express from "express";
import cors from "cors";
import helmet from "helmet";

import sportRoutes from "./routes/sportRoute.js";

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => {
  res.send("API running...");
});

app.use("/sports", sportRoutes);

export default app;
