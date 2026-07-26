const { openConnection, closeConnection } = require("../app_api/models/db");
const Trip = require("../app_api/models/trip");
const { testEnvironment } = require("./test-support");

Object.assign(process.env, testEnvironment);

async function inspectTrips() {
  try {
    await openConnection();

    const trips = await Trip.find().sort({ order: 1 }).lean();

    console.log(`Trip count: ${trips.length}`);
    console.log(JSON.stringify(trips, null, 2));
  } catch (error) {
    console.error("Trip inspection failed:", error.message);
    process.exitCode = 1;
  } finally {
    await closeConnection();
  }
}

inspectTrips();
