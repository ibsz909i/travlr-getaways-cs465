# Travlr Getaways

Travlr Getaways is a full stack travel website built for CS 465. The project has a customer-facing website, a REST API, a MongoDB data layer, and an Angular admin single-page application. The public website shows trip information to customers, and the admin side lets a signed-in admin manage trip packages.

## Project Features

- Express customer-facing website with routes, controllers, and Handlebars views
- MongoDB and Mongoose models for trip and admin user data
- REST API for listing, adding, editing, and deleting trips
- Angular admin SPA with reusable trip list, trip card, login, and trip form components
- Admin login with token-based protected API endpoints
- API and Angular tests for the main project flows

## Run the Project

Install the server dependencies:

```bash
npm install
```

Install the Angular admin dependencies:

```bash
npm --prefix app_admin install
```

Start the Express server:

```bash
npm start
```

Start the Angular admin app:

```bash
npm run admin:start
```

The Express site runs on `http://localhost:3000`. The Angular admin app runs on the Angular development server.

Runtime startup is fail-closed. Set `MONGODB_URI` and a unique `JWT_SECRET` of at least 32 characters through your deployment platform or secret manager before starting the server. `.env.example` documents the required names, but the application does not load `.env` files automatically.

Create the first administrator as a one-time setup operation. Supply `MONGODB_URI`, `JWT_SECRET`, `ADMIN_NAME`, `ADMIN_EMAIL`, and an `ADMIN_PASSWORD` of at least 12 characters, then run:

```bash
npm run create-admin
```

The command normalizes the email, refuses duplicates, hashes the password, and never prints it.

> **Credential rotation required:** a previous bootstrap administrator was published in repository history. Treat that account as compromised. Delete or rotate any matching account in every deployed database before publishing or deploying this revision.

## Testing

The project includes scripts for checking the database seed data, API routes, security routes, Angular unit tests, and the Angular production build.

```bash
npm run inspect-db
npm run test-config
npm run test-api
npm run test-security
npm run admin:test
npm run admin:build
```

## Architecture

In this project, I used two types of frontend development. The first one is the Express and Handlebars customer-facing site. This part is more server-side because Express receives the route request, the controller prepares the data, and Handlebars renders the final HTML page. This works well for public pages like Home, Travel, Rooms, Meals, News, About, and Contact.

The second frontend is the Angular single-page application for the admin side. This part runs more in the browser. Angular uses components, services, routes, a guard, and an interceptor. The admin can move between the trip list, add screen, and edit screen without reloading the full website. JavaScript is also used in both sides of the project to handle logic, API requests, and data processing.

The backend uses MongoDB because the trip data fits well as documents. Each trip has fields like code, name, image, date, summary, description, and details. MongoDB makes it simple to store each trip as one document, and Mongoose gives the project a schema so the data still has structure and validation. This was a good match for a small travel package app that needs to read and update trip records.

## Functionality

JSON is different from JavaScript because JSON is a data format, while JavaScript is a programming language. JSON looks similar to JavaScript objects, but it is used mainly to send data between systems. In this project, JSON connects the frontend and backend. The API returns trip data as JSON, the Express site can use that data to render pages, and the Angular admin app can use the same data to show cards and fill out forms.

I refactored the project several times to make it cleaner and easier to use. The static HTML pages were moved into Handlebars templates so trip data could be rendered dynamically. The database access was moved out of the public page controller and into REST API endpoints. Later, the Angular admin app used a trip data service instead of putting API calls directly inside each component. I also reused UI components like the trip card and trip form. This helped reduce repeated code and made the add and edit screens easier to maintain.

## Testing

Methods, endpoints, and security are important parts of a full stack application. A method explains what kind of request is being made, such as GET to read data, POST to create data, PUT to update data, and DELETE to remove data. An endpoint is the URL that receives the request, such as `/api/trips` or `/api/trips/:tripCode`. The API must return the correct status code and JSON response for both successful and failed requests.

Testing became more detailed after security was added. Public routes like `GET /api/trips` can be tested directly, but protected routes need a valid admin token. I tested login first, then used the returned token to test profile, single trip lookup, add trip, update trip, and delete trip. I also checked negative cases, like a wrong password, a missing token, and a trip code that does not exist. This helped me understand that security is not only about the login page. The server also has to protect the API endpoints so users cannot bypass the Angular interface.

## Reflection

This course helped me understand how the frontend, backend, API, database, and security parts of a web application fit together. Before this project, I understood small pieces of web development, but this course made the full stack process clearer. I learned how to build an Express MVC site, connect it to MongoDB with Mongoose, create REST endpoints, and use Angular for an admin SPA.

The biggest skill I developed was connecting different parts of an application and testing that they work together. I also got more practice with refactoring, reusable components, API testing, and authentication. These skills help me become a stronger candidate because many real web development jobs need people who can understand the full flow of an application, not just one screen or one file.
