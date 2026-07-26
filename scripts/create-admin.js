const mongoose = require("mongoose");
const { loadRuntimeConfig } = require("../app_api/config/runtime");
const User = require("../app_api/models/user");

function requireAdminValue(name) {
  const value = String(process.env[name] ?? "").trim();

  if (!value) {
    throw new Error(`${name} is required.`);
  }

  return value;
}

async function createAdministrator() {
  try {
    const { databaseUri } = loadRuntimeConfig();
    const name = requireAdminValue("ADMIN_NAME");
    const email = requireAdminValue("ADMIN_EMAIL").toLowerCase();
    const password = requireAdminValue("ADMIN_PASSWORD");

    if (password.length < 12) {
      throw new Error("ADMIN_PASSWORD must be at least 12 characters.");
    }

    await mongoose.connect(databaseUri);

    const existingUser = await User.exists({ email });

    if (existingUser) {
      throw new Error(`An administrator already exists for ${email}.`);
    }

    const user = new User({
      name,
      email,
      role: "admin",
    });

    user.setPassword(password);
    await user.save();

    console.log(`Administrator created for ${email}.`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  }
}

createAdministrator();
