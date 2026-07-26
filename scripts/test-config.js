const assert = require("node:assert/strict");
const fs = require("node:fs");
const { spawnSync } = require("node:child_process");
const { loadRuntimeConfig } = require("../app_api/config/runtime");
const User = require("../app_api/models/user");
const testSupport = require("./test-support");

assert.equal(
  Object.hasOwn(testSupport, "legacyAdminCredentials"),
  false,
  "Test support must not commit or export retired administrator credentials."
);

const exampleEnvironment = Object.fromEntries(
  fs
    .readFileSync(".env.example", "utf8")
    .split(/\r?\n/)
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => {
      const separator = line.indexOf("=");
      return [line.slice(0, separator), line.slice(separator + 1)];
    })
);

assert.equal(
  exampleEnvironment.ADMIN_EMAIL,
  "",
  ".env.example must not provide a usable administrator email."
);
assert.equal(
  exampleEnvironment.ADMIN_PASSWORD,
  "",
  ".env.example must not provide a usable administrator password."
);

const unchangedExampleSetup = spawnSync(
  process.execPath,
  ["scripts/create-admin.js"],
  {
    cwd: process.cwd(),
    env: exampleEnvironment,
    encoding: "utf8",
  }
);

assert.notEqual(unchangedExampleSetup.status, 0);
assert.match(unchangedExampleSetup.stderr, /ADMIN_EMAIL/);

assert.throws(
  () => loadRuntimeConfig({ environment: "production", env: {} }),
  /MONGODB_URI/
);
assert.throws(
  () =>
    loadRuntimeConfig({
      environment: "production",
      env: { MONGODB_URI: "mongodb://127.0.0.1/travlr" },
    }),
  /JWT_SECRET/
);
assert.deepEqual(
  loadRuntimeConfig({
    environment: "test",
    env: {
      TRAVLR_USE_MEMORY_DB: "true",
      JWT_SECRET: "synthetic-test-secret-at-least-32-characters",
    },
  }),
  {
    databaseUri: undefined,
    jwtSecret: "synthetic-test-secret-at-least-32-characters",
    useMemoryDatabase: true,
  }
);

const firstUser = new User();
const secondUser = new User();

firstUser.setPassword("synthetic-password");
secondUser.setPassword("synthetic-password");

assert.equal(firstUser.iterations, 210_000);
assert.equal(firstUser.keylen, 64);
assert.equal(firstUser.digest, "sha512");
assert.notEqual(firstUser.salt, secondUser.salt);
assert.notEqual(firstUser.hash, secondUser.hash);
assert.equal(firstUser.validPassword("synthetic-password"), true);
assert.equal(firstUser.validPassword("wrong-synthetic-password"), false);

console.log("Runtime configuration and password hashing verification passed.");
