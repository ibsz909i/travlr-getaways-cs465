const express = require("express");
const travelerController = require("../controllers/traveler");

const router = express.Router();

router.get("/", travelerController.home);
router.get("/travel", travelerController.travel);
router.get("/rooms", travelerController.rooms);
router.get("/meals", travelerController.meals);
router.get("/news", travelerController.news);
router.get("/about", travelerController.about);
router.get("/contact", travelerController.contact);

router.get("/index", (_request, response) => {
  response.redirect("/");
});

router.get("/index.html", (_request, response) => {
  response.redirect("/");
});

router.get("/travel.html", (_request, response) => {
  response.redirect("/travel");
});

router.get("/rooms.html", (_request, response) => {
  response.redirect("/rooms");
});

router.get("/meals.html", (_request, response) => {
  response.redirect("/meals");
});

router.get("/news.html", (_request, response) => {
  response.redirect("/news");
});

router.get("/about.html", (_request, response) => {
  response.redirect("/about");
});

router.get("/contact.html", (_request, response) => {
  response.redirect("/contact");
});

router.get("/dives", (_request, response) => {
  response.redirect("/travel");
});

router.get("/dives.html", (_request, response) => {
  response.redirect("/travel");
});

router.get("/foods", (_request, response) => {
  response.redirect("/meals");
});

router.get("/foods.html", (_request, response) => {
  response.redirect("/meals");
});

module.exports = router;
