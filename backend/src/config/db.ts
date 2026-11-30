import * as dns from "node:dns";
import mongoose from "mongoose";
import { env } from "./env";

// Solución DNS únicamente para desarrollo local
if (env.nodeEnv !== "production") {
  dns.setServers(["1.1.1.1", "8.8.8.8"]);
}

export const conectarDB = async (): Promise<void> => {
  await mongoose.connect(env.mongoUri);
  console.log("✅ Conectado a MongoDB");
};
