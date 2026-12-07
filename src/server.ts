import mongoose from "mongoose";
import app from "./app";
import Appointment from "./models/appointment.model";

const mongoUri = process.env.MONGOURI;
const jwtSecret = process.env.JWT_SECRET;
const port = Number(process.env.PORT ?? 7000);

if (!mongoUri || !jwtSecret) {
  throw new Error("MONGOURI and JWT_SECRET must be set in the environment");
}

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be a valid port number");
}

await mongoose.connect(mongoUri);
await Appointment.init();
console.log("MongoDB connected");

app.listen(port, () => {
  console.log(`API listening on port ${port}`);
});
