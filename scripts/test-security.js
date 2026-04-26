const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");

const port = process.env.PORT || "3002";
const baseUrl = `http://127.0.0.1:${port}`;
const adminCredentials = {
  email: "admin@travlr.com",
  password: "TravlrAdmin!2026",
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

async function verifySecurity() {
  const serverProcess = await startServer();

  try {
    const invalidLoginResponse = await fetch(`${baseUrl}/api/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: adminCredentials.email,
        password: "wrong-password",
      }),
    });
    const invalidLoginBody = await invalidLoginResponse.json();

    assert.equal(invalidLoginResponse.status, 401);
    assert.match(invalidLoginBody.message, /incorrect/i);

    const unauthorizedTripResponse = await fetch(`${baseUrl}/api/trips/sunset-bay`);
    const unauthorizedTripBody = await unauthorizedTripResponse.json();

    assert.equal(unauthorizedTripResponse.status, 401);
    assert.match(unauthorizedTripBody.message, /token/i);

    const loginResponse = await fetch(`${baseUrl}/api/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(adminCredentials),
    });
    const loginBody = await loginResponse.json();

    assert.equal(loginResponse.status, 200);
    assert.equal(typeof loginBody.token, "string");
    assert.equal(loginBody.user.email, adminCredentials.email);

    const profileResponse = await fetch(`${baseUrl}/api/profile`, {
      headers: {
        Authorization: `Bearer ${loginBody.token}`,
      },
    });
    const profileBody = await profileResponse.json();

    assert.equal(profileResponse.status, 200);
    assert.equal(profileBody.user.name, "Travlr Admin");
    assert.equal(profileBody.user.role, "admin");

    const securedTripResponse = await fetch(`${baseUrl}/api/trips/sunset-bay`, {
      headers: {
        Authorization: `Bearer ${loginBody.token}`,
      },
    });
    const securedTripBody = await securedTripResponse.json();

    assert.equal(securedTripResponse.status, 200);
    assert.equal(securedTripBody.code, "sunset-bay");

    console.log("Security verification passed.");
    console.log("POST /api/login with wrong password -> 401");
    console.log("GET /api/trips/sunset-bay without token -> 401");
    console.log("POST /api/login with mock admin data -> 200");
    console.log("GET /api/profile with token -> 200");
    console.log("GET /api/trips/sunset-bay with token -> 200");
  } finally {
    await stopServer(serverProcess);
  }
}

verifySecurity().catch((error) => {
  console.error("Security verification failed:", error.message);
  process.exitCode = 1;
});
