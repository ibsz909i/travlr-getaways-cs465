const { spawn } = require("node:child_process");

const testAdmin = Object.freeze({
  name: "Synthetic Test Administrator",
  email: "administrator@example.test",
  password: "Synthetic-Admin-Password-2026",
});

const testEnvironment = Object.freeze({
  NODE_ENV: "test",
  TRAVLR_USE_MEMORY_DB: "true",
  JWT_SECRET: "synthetic-test-secret-at-least-32-characters",
  TEST_ADMIN_NAME: testAdmin.name,
  TEST_ADMIN_EMAIL: testAdmin.email,
  TEST_ADMIN_PASSWORD: testAdmin.password,
});

const legacyAdminCredentials = Object.freeze({
  email: ["admin", "@travlr", ".com"].join(""),
  password: ["Travlr", "Admin!", "2026"].join(""),
});

const CONFIGURATION_KEYS = [
  "MONGODB_URI",
  "JWT_SECRET",
  "TRAVLR_USE_MEMORY_DB",
  "TEST_ADMIN_NAME",
  "TEST_ADMIN_EMAIL",
  "TEST_ADMIN_PASSWORD",
  "ADMIN_NAME",
  "ADMIN_EMAIL",
  "ADMIN_PASSWORD",
];

function createProcessEnvironment(overrides = {}) {
  const environment = { ...process.env };

  for (const key of CONFIGURATION_KEYS) {
    delete environment[key];
  }

  return {
    ...environment,
    ...overrides,
  };
}

function startServer(port) {
  return new Promise((resolve, reject) => {
    const serverProcess = spawn(process.execPath, ["app.js"], {
      cwd: process.cwd(),
      env: createProcessEnvironment({ ...testEnvironment, PORT: String(port) }),
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stderr = "";
    const timeout = setTimeout(() => {
      serverProcess.kill("SIGTERM");
      reject(
        new Error(
          `Timed out waiting for the Travlr server to start. ${stderr}`.trim()
        )
      );
    }, 20_000);

    function handleReady(data) {
      if (data.toString().includes("Travlr Getaways is running")) {
        clearTimeout(timeout);
        serverProcess.stdout.off("data", handleReady);
        resolve(serverProcess);
      }
    }

    serverProcess.stdout.on("data", handleReady);
    serverProcess.stderr.on("data", (data) => {
      stderr += data.toString();
    });
    serverProcess.once("exit", (code) => {
      clearTimeout(timeout);
      if (code !== 0) {
        reject(
          new Error(
            `Travlr server exited early with code ${code}. ${stderr}`.trim()
          )
        );
      }
    });
  });
}

async function stopServer(serverProcess) {
  if (serverProcess.exitCode !== null) {
    return;
  }

  await new Promise((resolve) => {
    serverProcess.once("exit", resolve);
    serverProcess.kill("SIGTERM");
  });
}

async function login(baseUrl, credentials) {
  const response = await fetch(`${baseUrl}/api/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });
  const body = await response.json();

  return { response, body };
}

module.exports = {
  createProcessEnvironment,
  legacyAdminCredentials,
  login,
  startServer,
  stopServer,
  testAdmin,
  testEnvironment,
};
