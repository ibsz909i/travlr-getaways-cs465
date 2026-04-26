const express = require("express");
const authenticationController = require("../controllers/authentication");
const authMiddleware = require("../middleware/auth");
const tripController = require("../controllers/trips");

const router = express.Router();

router.get("/", (_request, response) => {
  response.json({
    message: "Travlr API",
    routes: [
      "POST /api/login",
      "GET /api/profile",
      "GET /api/trips",
      "GET /api/trips/:tripCode (admin only)",
      "POST /api/trips (admin only)",
      "PUT /api/trips/:tripCode (admin only)",
      "DELETE /api/trips/:tripCode (admin only)",
    ],
  });
});

router.post("/login", authenticationController.login);
router.get("/profile", authMiddleware.requireAdmin, authenticationController.profile);
router.get("/trips", tripController.tripsList);
router.get("/trips/:tripCode", authMiddleware.requireAdmin, tripController.tripsFindByCode);
router.post("/trips", authMiddleware.requireAdmin, tripController.tripsAdd);
router.put("/trips/:tripCode", authMiddleware.requireAdmin, tripController.tripsUpdateByCode);
router.delete("/trips/:tripCode", authMiddleware.requireAdmin, tripController.tripsDeleteByCode);

module.exports = router;
