import { configDotenv } from "dotenv";
import express from "express";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
configDotenv();

const app = express();

app.use(express.json());

//Routes
app.use("/auth", authRoutes);
app.use("/users", userRoutes);
//Auth
//User

export default app;
