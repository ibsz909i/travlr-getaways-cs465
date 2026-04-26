const express = require("express");
const hbs = require("hbs");
const path = require("path");
const { openConnection, closeConnection } = require("./app_api/models/db");
const apiRoutes = require("./app_api/routes/index");
const siteRoutes = require("./app_server/routes/index");

const app = express();
const publicDir = path.join(__dirname, "public");
const viewsDir = path.join(__dirname, "app_server", "views");
const port = process.env.PORT || 3000;

app.set("views", viewsDir);
app.set("view engine", "hbs");

hbs.registerPartials(path.join(viewsDir, "partials"));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(publicDir));
app.use("/api", apiRoutes);
app.use("/", siteRoutes);

async function startServer() {
  try {
    await openConnection();

    const server = app.listen(port, () => {
      console.log(`Travlr Getaways is running at http://localhost:${port}`);
    });

    let isClosing = false;

    async function shutdown() {
      if (isClosing) {
        return;
      }

      isClosing = true;

      server.close(async () => {
        await closeConnection();
        process.exit(0);
      });
    }

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("Travlr Getaways could not start.", error.message);
    process.exit(1);
  }
}

startServer();
