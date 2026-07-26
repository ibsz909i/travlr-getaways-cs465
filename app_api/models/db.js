const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const { loadRuntimeConfig } = require("../config/runtime");
const tripsSeed = require("../data/trips.json");
const Trip = require("./trip");
const User = require("./user");

let memoryServer;

mongoose.connection.on("connected", () => {
  console.log("Mongoose connected.");
});

mongoose.connection.on("error", (error) => {
  console.error("Mongoose error:", error.message);
});

mongoose.connection.on("disconnected", () => {
  console.log("Mongoose disconnected.");
});

async function seedTrips() {
  const totalTrips = await Trip.countDocuments();

  if (totalTrips > 0) {
    return;
  }

  await Trip.insertMany(tripsSeed);
  console.log("Trips collection loaded with sample data.");
}

function requireTestValue(name) {
  const value = String(process.env[name] ?? "").trim();

  if (!value) {
    throw new Error(`${name} is required for the test administrator.`);
  }

  return value;
}

async function seedTestAdministrator() {
  if (process.env.NODE_ENV !== "test") {
    throw new Error("The synthetic administrator is restricted to test mode.");
  }

  const name = requireTestValue("TEST_ADMIN_NAME");
  const email = requireTestValue("TEST_ADMIN_EMAIL").toLowerCase();
  const password = requireTestValue("TEST_ADMIN_PASSWORD");
  const user = new User({
    name,
    email,
    role: "admin",
  });

  user.setPassword(password);
  await user.save();
  console.log("Synthetic test administrator created.");
}

async function openConnection() {
  const config = loadRuntimeConfig();
  let databaseUri = config.databaseUri;

  if (config.useMemoryDatabase) {
    memoryServer = await MongoMemoryServer.create();
    databaseUri = memoryServer.getUri("travlr");
  }

  await mongoose.connect(databaseUri);
  await seedTrips();

  if (config.useMemoryDatabase) {
    await seedTestAdministrator();
  }
}

async function closeConnection() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }

  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = undefined;
  }
}

module.exports = {
  openConnection,
  closeConnection,
};
