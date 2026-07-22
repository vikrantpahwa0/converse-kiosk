import express from "express";
import cors from "cors";

import db from "./database/index.js";
import userRoutes from "./routes/users.routes.js";
import projectRoutes from "./routes/projects.routes.js"

const app = express();

app.use(cors());

// Increase payload size limit BEFORE any routes
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use("/auth", userRoutes);
app.use("/projects", projectRoutes);

const PORT = process.env.PORT || 3000;

db.sequelize
  .authenticate()
  .then(() => {
    console.log("Database connected");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  });
