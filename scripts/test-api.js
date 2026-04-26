const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");

const port = process.env.PORT || "3001";
const baseUrl = `http://127.0.0.1:${port}`;
const adminCredentials = {
  email: "admin@travlr.com",
  password: "TravlrAdmin!2026",
};
const newTrip = {
  order: 5,
  code: "lagoon-escape",
  name: "Lagoon Escape",
  image: "reef2.jpg",
  alt: "Lagoon Escape",
  date: "April 24, 2026",
  summary: "A short afternoon trip with calm water and a quiet lagoon stop.",
  description:
    "Lagoon Escape is a quiet trip for guests who want a simple ride, light snorkeling, and an easy return to shore.",
  details:
    "This trip includes a gentle boat ride, a short lagoon stop, and time to relax before returning to the dock.",
};

function startServer() {
  return new Promise((resolve, reject) => {
    const serverProcess = spawn(process.execPath, ["app.js"], {
      cwd: process.cwd(),
      env: { ...process.env, PORT: port },
      stdio: ["ignore", "pipe", "pipe"],
    });

    const timeout = setTimeout(() => {
      serverProcess.kill("SIGTERM");
      reject(new Error("Timed out waiting for the Travlr server to start."));
    }, 15000);

    function handleReady(data) {
      const output = data.toString();

      if (output.includes("Travlr Getaways is running")) {
        clearTimeout(timeout);
        serverProcess.stdout.off("data", handleReady);
        resolve(serverProcess);
      }
    }

    serverProcess.stdout.on("data", handleReady);
    serverProcess.stderr.on("data", (data) => {
      const output = data.toString();
      if (output.trim()) {
        process.stderr.write(output);
      }
    });
    serverProcess.on("exit", (code) => {
      clearTimeout(timeout);
      if (code !== 0) {
        reject(new Error(`Travlr server exited early with code ${code}.`));
      }
    });
  });
}

async function stopServer(serverProcess) {
  await new Promise((resolve) => {
    serverProcess.once("exit", resolve);
    serverProcess.kill("SIGTERM");
  });
}

async function verifyApi() {
  const serverProcess = await startServer();

  try {
    const loginResponse = await fetch(`${baseUrl}/api/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(adminCredentials),
    });
    const loginBody = await loginResponse.json();
    const authHeaders = {
      Authorization: `Bearer ${loginBody.token}`,
      "Content-Type": "application/json",
    };

    assert.equal(loginResponse.status, 200);
    assert.equal(typeof loginBody.token, "string");

    const tripsResponse = await fetch(`${baseUrl}/api/trips`);
    const trips = await tripsResponse.json();

    assert.equal(tripsResponse.status, 200);
    assert.equal(Array.isArray(trips), true);
    assert.equal(trips.length, 4);
    assert.equal(trips[0].code, "gale-reef");

    const tripResponse = await fetch(`${baseUrl}/api/trips/dawsons-reef`, {
      headers: {
        Authorization: `Bearer ${loginBody.token}`,
      },
    });
    const trip = await tripResponse.json();

    assert.equal(tripResponse.status, 200);
    assert.equal(trip.code, "dawsons-reef");
    assert.equal(typeof trip.description, "string");

    const missingTripResponse = await fetch(`${baseUrl}/api/trips/not-a-real-trip`, {
      headers: {
        Authorization: `Bearer ${loginBody.token}`,
      },
    });
    const missingTrip = await missingTripResponse.json();

    assert.equal(missingTripResponse.status, 404);
    assert.match(missingTrip.message, /not found/i);

    const createResponse = await fetch(`${baseUrl}/api/trips`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify(newTrip),
    });
    const createdTrip = await createResponse.json();

    assert.equal(createResponse.status, 201);
    assert.equal(createdTrip.code, newTrip.code);
    assert.equal(createdTrip.order, newTrip.order);

    const travelPageAfterCreate = await fetch(`${baseUrl}/travel`);
    const travelPageHtml = await travelPageAfterCreate.text();

    assert.equal(travelPageAfterCreate.status, 200);
    assert.match(travelPageHtml, /Lagoon Escape/);

    const updateResponse = await fetch(`${baseUrl}/api/trips/${newTrip.code}`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({
        ...newTrip,
        name: "Lagoon Escape Updated",
        alt: "Lagoon Escape Updated",
        date: "April 25, 2026",
        summary: "Updated summary for the lagoon trip.",
        description: "Lagoon Escape is updated with new details for the admin SPA test.",
        details: "This update checks that the trip can be edited and saved through the API.",
      }),
    });
    const updatedTrip = await updateResponse.json();

    assert.equal(updateResponse.status, 200);
    assert.equal(updatedTrip.name, "Lagoon Escape Updated");

    const deleteResponse = await fetch(`${baseUrl}/api/trips/${newTrip.code}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${loginBody.token}`,
      },
    });

    assert.equal(deleteResponse.status, 204);

    const afterDeleteResponse = await fetch(`${baseUrl}/api/trips/${newTrip.code}`, {
      headers: {
        Authorization: `Bearer ${loginBody.token}`,
      },
    });
    const afterDeleteBody = await afterDeleteResponse.json();

    assert.equal(afterDeleteResponse.status, 404);
    assert.match(afterDeleteBody.message, /not found/i);

    console.log("API verification passed.");
    console.log("POST /api/login -> 200 returns an auth token");
    console.log("GET /api/trips -> 200 with all trips");
    console.log("GET /api/trips/dawsons-reef with token -> 200 with one trip");
    console.log("POST /api/trips -> 201 creates a new trip");
    console.log("PUT /api/trips/lagoon-escape -> 200 updates a trip");
    console.log("DELETE /api/trips/lagoon-escape -> 204 deletes a trip");
    console.log("/travel reflects the new trip after it is added");
    console.log("GET /api/trips/not-a-real-trip with token -> 404 with JSON error");
  } finally {
    await stopServer(serverProcess);
  }
}

verifyApi().catch((error) => {
  console.error("API verification failed:", error.message);
  process.exitCode = 1;
});
