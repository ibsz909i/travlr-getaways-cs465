const assert = require("node:assert/strict");
const { spawn, spawnSync } = require("node:child_process");
const { MongoMemoryServer } = require("mongodb-memory-server");
const mongoose = require("mongoose");
const User = require("../app_api/models/user");
const { closeConnection, openConnection } = require("../app_api/models/db");
const {
  createProcessEnvironment,
  login,
  startServer,
  stopServer,
  testAdmin,
  testEnvironment,
} = require("./test-support");

const port = process.env.PORT || "3002";
const baseUrl = `http://127.0.0.1:${port}`;

function getRetiredAdministratorCredentials() {
  const email = String(process.env.RETIRED_ADMIN_EMAIL ?? "").trim();
  const password = String(process.env.RETIRED_ADMIN_PASSWORD ?? "");

  if (!email && !password) {
    return undefined;
  }

  assert.ok(
    email && password,
    "RETIRED_ADMIN_EMAIL and RETIRED_ADMIN_PASSWORD must be supplied together."
  );

  return { email, password };
}

function runCommand(script, environment) {
  return spawnSync(process.execPath, [script], {
    cwd: process.cwd(),
    env: createProcessEnvironment(environment),
    encoding: "utf8",
  });
}

async function verifyCreateAdminCommand() {
  const memoryServer = await MongoMemoryServer.create();
  const environment = {
    NODE_ENV: "production",
    MONGODB_URI: memoryServer.getUri("travlr-admin-command"),
    JWT_SECRET: testEnvironment.JWT_SECRET,
    ADMIN_NAME: testAdmin.name,
    ADMIN_EMAIL: testAdmin.email,
    ADMIN_PASSWORD: testAdmin.password,
  };

  try {
    const created = runCommand("scripts/create-admin.js", environment);

    assert.equal(created.status, 0, created.stderr);
    assert.match(created.stdout, new RegExp(testAdmin.email));
    assert.doesNotMatch(created.stdout, new RegExp(testAdmin.password));
    assert.doesNotMatch(created.stderr, new RegExp(testAdmin.password));

    await mongoose.connect(environment.MONGODB_URI);
    const user = await User.findOne({ email: testAdmin.email });

    assert.equal(user?.role, "admin");
    assert.equal(user?.validPassword(testAdmin.password), true);
    await mongoose.connection.close();

    const duplicate = runCommand("scripts/create-admin.js", environment);

    assert.notEqual(duplicate.status, 0);
    assert.match(duplicate.stderr, /already exists/i);

    const shortPassword = runCommand("scripts/create-admin.js", {
      ...environment,
      ADMIN_EMAIL: "short-password@example.test",
      ADMIN_PASSWORD: "too-short",
    });

    assert.notEqual(shortPassword.status, 0);
    assert.match(shortPassword.stderr, /12 characters/i);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    await memoryServer.stop();
  }
}

async function verifyProductionFailsClosed() {
  await new Promise((resolve, reject) => {
    const serverProcess = spawn(process.execPath, ["app.js"], {
      cwd: process.cwd(),
      env: createProcessEnvironment({
        NODE_ENV: "production",
        PORT: String(Number(port) + 20),
      }),
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stderr = "";
    const timeout = setTimeout(() => {
      serverProcess.kill("SIGTERM");
      reject(new Error("Production startup did not fail closed."));
    }, 10_000);

    serverProcess.stderr.on("data", (data) => {
      stderr += data.toString();
    });
    serverProcess.stdout.on("data", (data) => {
      if (data.toString().includes("Travlr Getaways is running")) {
        clearTimeout(timeout);
        serverProcess.kill("SIGTERM");
        reject(new Error("Production started without required configuration."));
      }
    });
    serverProcess.once("exit", (code) => {
      clearTimeout(timeout);
      try {
        assert.notEqual(code, 0);
        assert.match(stderr, /MONGODB_URI/);
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  });
}

async function verifyNormalDatabaseHasNoDefaultAdministrator() {
  const memoryServer = await MongoMemoryServer.create();
  const originalEnvironment = {
    NODE_ENV: process.env.NODE_ENV,
    MONGODB_URI: process.env.MONGODB_URI,
    JWT_SECRET: process.env.JWT_SECRET,
    TRAVLR_USE_MEMORY_DB: process.env.TRAVLR_USE_MEMORY_DB,
    TEST_ADMIN_NAME: process.env.TEST_ADMIN_NAME,
    TEST_ADMIN_EMAIL: process.env.TEST_ADMIN_EMAIL,
    TEST_ADMIN_PASSWORD: process.env.TEST_ADMIN_PASSWORD,
  };

  Object.assign(process.env, {
    NODE_ENV: "test",
    MONGODB_URI: memoryServer.getUri("travlr-empty-users"),
    JWT_SECRET: testEnvironment.JWT_SECRET,
  });
  delete process.env.TRAVLR_USE_MEMORY_DB;
  delete process.env.TEST_ADMIN_NAME;
  delete process.env.TEST_ADMIN_EMAIL;
  delete process.env.TEST_ADMIN_PASSWORD;

  try {
    await openConnection();
    assert.equal(await User.countDocuments(), 0);
  } finally {
    await closeConnection();
    await memoryServer.stop();

    for (const [key, value] of Object.entries(originalEnvironment)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  }
}

function verifyExplicitSecretAcrossProcesses() {
  const createResult = spawnSync(
    process.execPath,
    [
      "-e",
      "process.stdout.write(require('./app_api/services/jwt').createToken({sub:'synthetic-user'}))",
    ],
    {
      cwd: process.cwd(),
      env: createProcessEnvironment(testEnvironment),
      encoding: "utf8",
    }
  );

  assert.equal(createResult.status, 0, createResult.stderr);

  const verifyResult = spawnSync(
    process.execPath,
    [
      "-e",
      "const payload=require('./app_api/services/jwt').verifyToken(process.argv[1]); process.stdout.write(payload.sub)",
      createResult.stdout,
    ],
    {
      cwd: process.cwd(),
      env: createProcessEnvironment(testEnvironment),
      encoding: "utf8",
    }
  );

  assert.equal(verifyResult.status, 0, verifyResult.stderr);
  assert.equal(verifyResult.stdout, "synthetic-user");
}

async function verifySecurity() {
  await verifyCreateAdminCommand();
  await verifyProductionFailsClosed();
  await verifyNormalDatabaseHasNoDefaultAdministrator();
  verifyExplicitSecretAcrossProcesses();

  const serverProcess = await startServer(port);

  try {
    const retiredCredentials = getRetiredAdministratorCredentials();

    if (retiredCredentials) {
      const { response: retiredResponse } = await login(
        baseUrl,
        retiredCredentials
      );

      assert.equal(retiredResponse.status, 401);
    }

    const invalidLoginResponse = await fetch(`${baseUrl}/api/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: testAdmin.email,
        password: "wrong-synthetic-password",
      }),
    });
    const invalidLoginBody = await invalidLoginResponse.json();

    assert.equal(invalidLoginResponse.status, 401);
    assert.match(invalidLoginBody.message, /incorrect/i);

    const unauthorizedTripResponse = await fetch(
      `${baseUrl}/api/trips/sunset-bay`
    );
    const unauthorizedTripBody = await unauthorizedTripResponse.json();

    assert.equal(unauthorizedTripResponse.status, 401);
    assert.match(unauthorizedTripBody.message, /token/i);

    const { response: loginResponse, body: loginBody } = await login(
      baseUrl,
      testAdmin
    );

    assert.equal(loginResponse.status, 200);
    assert.equal(typeof loginBody.token, "string");
    assert.equal(loginBody.user.email, testAdmin.email);

    const profileResponse = await fetch(`${baseUrl}/api/profile`, {
      headers: {
        Authorization: `Bearer ${loginBody.token}`,
      },
    });
    const profileBody = await profileResponse.json();

    assert.equal(profileResponse.status, 200);
    assert.equal(profileBody.user.name, testAdmin.name);
    assert.equal(profileBody.user.role, "admin");

    const securedTripResponse = await fetch(
      `${baseUrl}/api/trips/sunset-bay`,
      {
        headers: {
          Authorization: `Bearer ${loginBody.token}`,
        },
      }
    );
    const securedTripBody = await securedTripResponse.json();

    assert.equal(securedTripResponse.status, 200);
    assert.equal(securedTripBody.code, "sunset-bay");

    console.log("Security verification passed.");
    console.log("Production startup fails closed without required configuration");
    console.log("Normal databases receive no default administrator");
    console.log(
      retiredCredentials
        ? "Externally supplied retired administrator login -> 401"
        : "Retired administrator rejection check skipped (no external credentials supplied)"
    );
    console.log("Synthetic test administrator login -> 200");
    console.log("JWT tokens verify across processes with the explicit test secret");
  } finally {
    await stopServer(serverProcess);
  }
}

verifySecurity().catch((error) => {
  console.error("Security verification failed:", error.message);
  process.exitCode = 1;
});
