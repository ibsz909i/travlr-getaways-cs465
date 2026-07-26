const crypto = require("node:crypto");
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    role: {
      type: String,
      required: true,
      default: "admin",
      trim: true,
      lowercase: true,
    },
    salt: {
      type: String,
      required: true,
    },
    hash: {
      type: String,
      required: true,
    },
    iterations: {
      type: Number,
      required: true,
    },
    keylen: {
      type: Number,
      required: true,
    },
    digest: {
      type: String,
      required: true,
    },
  },
  {
    collection: "users",
  }
);

userSchema.methods.setPassword = function setPassword(password) {
  this.salt = crypto.randomBytes(16).toString("hex");
  this.iterations = 210_000;
  this.keylen = 64;
  this.digest = "sha512";
  this.hash = crypto
    .pbkdf2Sync(password, this.salt, this.iterations, this.keylen, this.digest)
    .toString("hex");
};

userSchema.methods.validPassword = function validPassword(password) {
  const candidateHash = crypto
    .pbkdf2Sync(password, this.salt, this.iterations, this.keylen, this.digest)
    .toString("hex");

  const storedHash = Buffer.from(this.hash, "hex");
  const submittedHash = Buffer.from(candidateHash, "hex");

  if (storedHash.length !== submittedHash.length) {
    return false;
  }

  return crypto.timingSafeEqual(storedHash, submittedHash);
};

userSchema.methods.publicProfile = function publicProfile() {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    role: this.role,
  };
};

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
