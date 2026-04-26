const User = require("../models/user");
const { createToken } = require("../services/jwt");

function sendJsonResponse(response, status, content) {
  response.status(status).json(content);
}

async function login(request, response) {
  const email = String(request.body.email ?? "")
    .trim()
    .toLowerCase();
  const password = String(request.body.password ?? "");

  if (!email || !password) {
    sendJsonResponse(response, 400, {
      message: "Email and password are required.",
    });
    return;
  }

  try {
    const user = await User.findOne({ email });

    if (!user || !user.validPassword(password)) {
      sendJsonResponse(response, 401, {
        message: "Email or password is incorrect.",
      });
      return;
    }

    const token = createToken({
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    sendJsonResponse(response, 200, {
      token,
      user: user.publicProfile(),
    });
  } catch (_error) {
    sendJsonResponse(response, 500, {
      message: "Login is not available right now.",
    });
  }
}

function profile(request, response) {
  sendJsonResponse(response, 200, {
    user: request.user.publicProfile(),
  });
}

module.exports = {
  login,
  profile,
};
