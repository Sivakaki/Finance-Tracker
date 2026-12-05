import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { startRecurringJob } from "./jobs/recurringJob.js";

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    startRecurringJob();
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
