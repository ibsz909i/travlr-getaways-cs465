const crypto = require("node:crypto");

let runtimeSecret;

function getJwtSecret() {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }

  if (!runtimeSecret) {
    runtimeSecret = crypto.randomBytes(48).toString("hex");
  }

  return runtimeSecret;
}

function encodeSegment(value) {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function signSegment(unsignedToken) {
  return crypto.createHmac("sha256", getJwtSecret()).update(unsignedToken).digest("base64url");
}

function createToken(payload, expiresInSeconds = 60 * 60 * 4) {
  const issuedAt = Math.floor(Date.now() / 1000);
  const header = encodeSegment({ alg: "HS256", typ: "JWT" });
  const body = encodeSegment({
    ...payload,
    iat: issuedAt,
    exp: issuedAt + expiresInSeconds,
  });
  const unsignedToken = `${header}.${body}`;
  const signature = signSegment(unsignedToken);

  return `${unsignedToken}.${signature}`;
}

function verifyToken(token) {
  const [header, body, signature] = String(token || "").split(".");

  if (!header || !body || !signature) {
    throw new Error("Token format is invalid.");
  }

  const unsignedToken = `${header}.${body}`;
  const expectedSignature = signSegment(unsignedToken);
  const providedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSignature);

  if (
    providedBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(providedBuffer, expectedBuffer)
  ) {
    throw new Error("Token signature is invalid.");
  }

  const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));

  if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
    throw new Error("Token has expired.");
  }

  return payload;
}

module.exports = {
  createToken,
  verifyToken,
};
