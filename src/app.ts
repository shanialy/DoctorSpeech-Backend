import cors from "cors";
import dotenv from "dotenv";
import morgan from "morgan";
import morganBody from "morgan-body";
import { connectDB } from "./config/db";
import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import authRoutes from "./routes/authRoutes";
import userRoutes from "./routes/userRoutes";
import resourcesRoute from "./routes/resourcesRoute";
import therapistRoutes from "./routes/therapistRoute";
import paymentRoutes from "./routes/paymentRoute";
import webhookRoutes from "./routes/stripeWebhook.route";
import revenueCatRoutes from "./routes/revenueWebhook.route";
import screeningRoutes from "./routes/screeningRoutes";
import swaggerOptions from "./config/swagger";
import express, { Request, Response } from "express";
import { API_PREFIX } from "./config/environment";

dotenv.config();

const app = express();

connectDB();
app.get("/", (req: Request, res: Response) => {
  return res.json({ message: "Welcome to Doctor Speech APIs" });
});

const swaggerSpec = swaggerJSDoc(swaggerOptions);
// Middleware
app.use("/webhooks", webhookRoutes);
app.use("/revenue-cat", revenueCatRoutes);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: "*" }));
app.use(morgan("dev"));
app.use("/src/public/uploads", express.static("./src/public/uploads"));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

morganBody(app, {
  prettify: true,
  logReqUserAgent: true,
  logReqDateTime: true,
});

// Routes
app.use(`${API_PREFIX}/auth`, authRoutes);
app.use(`${API_PREFIX}/user`, userRoutes);
app.use(`${API_PREFIX}/therapist`, therapistRoutes);
app.use(`${API_PREFIX}/resource`, resourcesRoute);
app.use(`${API_PREFIX}/payment`, paymentRoutes);
app.use(`${API_PREFIX}/screening`, screeningRoutes);

export default app;
