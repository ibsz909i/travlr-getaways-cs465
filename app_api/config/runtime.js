const MINIMUM_JWT_SECRET_LENGTH = 32;

function requireValue(env, name) {
  const value = String(env[name] ?? "").trim();

  if (!value) {
    throw new Error(`${name} is required.`);
  }

  return value;
}

function loadRuntimeConfig({
  environment = process.env.NODE_ENV || "development",
  env = process.env,
} = {}) {
  const useMemoryDatabase =
    environment === "test" && env.TRAVLR_USE_MEMORY_DB === "true";
  const databaseUri = useMemoryDatabase
    ? undefined
    : requireValue(env, "MONGODB_URI");
  const jwtSecret = requireValue(env, "JWT_SECRET");

  if (jwtSecret.length < MINIMUM_JWT_SECRET_LENGTH) {
    throw new Error(
      `JWT_SECRET must be at least ${MINIMUM_JWT_SECRET_LENGTH} characters.`
    );
  }

  return {
    databaseUri,
    jwtSecret,
    useMemoryDatabase,
  };
}

module.exports = {
  loadRuntimeConfig,
};
