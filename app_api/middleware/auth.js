const User = require("../models/user");
const { verifyToken } = require("../services/jwt");

function sendJsonResponse(response, status, content) {
  response.status(status).json(content);
}

async function requireAdmin(request, response, next) {
  const authorizationHeader = request.headers.authorization || "";

  if (!authorizationHeader.startsWith("Bearer ")) {
    sendJsonResponse(response, 401, {
      message: "Authorization token is required.",
    });
    return;
  }

  try {
    const token = authorizationHeader.replace("Bearer ", "").trim();
    const payload = verifyToken(token);
    const user = await User.findById(payload.sub);

    if (!user || user.role !== "admin") {
      sendJsonResponse(response, 401, {
        message: "You are not allowed to use this admin endpoint.",
      });
      return;
    }

    request.auth = payload;
    request.user = user;
    next();
  } catch (_error) {
    sendJsonResponse(response, 401, {
      message: "Authorization token is invalid or expired.",
    });
  }
}

module.exports = {
  requireAdmin,
};
