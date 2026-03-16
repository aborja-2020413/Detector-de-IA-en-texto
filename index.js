import { config } from "dotenv";
config();

import { connect } from "./configs/mongo.js";

import { initServer } from "./configs/app.js";

(async () => {
  try {
    await connect();
    await initServer();
  } catch (error) {
    console.error("❌ Error iniciando servidor:", error);
  }
})();
