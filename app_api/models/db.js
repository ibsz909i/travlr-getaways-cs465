const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const tripsSeed = require("../data/trips.json");
const usersSeed = require("../data/users.json");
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

async function seedUsers() {
  const totalUsers = await User.countDocuments();

  if (totalUsers > 0) {
    return;
  }

  await User.insertMany(usersSeed);
  console.log("Users collection loaded with sample data.");
}

async function openConnection() {
  let databaseUri = process.env.MONGODB_URI;

  if (!databaseUri) {
    memoryServer = await MongoMemoryServer.create();
    databaseUri = memoryServer.getUri("travlr");
  }

  await mongoose.connect(databaseUri);
  await seedTrips();
  await seedUsers();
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
