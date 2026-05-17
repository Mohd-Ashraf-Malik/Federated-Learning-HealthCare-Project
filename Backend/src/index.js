import dotenv from "dotenv";
import connectDB from "./config/db.js";
import server from "./app.js";

dotenv.config({ path: "./.env" });

connectDB()
  .then(() => {
    server.on("error", (error) => {
      console.log("App cannot listen:", error);
    });

    server.listen(process.env.PORT || 8000, () => {
      console.log(`App is listening on port: ${process.env.PORT || 8000}`);
    });
  })
  .catch((error) => {
    console.log("MongoDB connection failed:", error);
  });
