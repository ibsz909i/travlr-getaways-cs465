const Trip = require("../models/trip");

function sendJsonResponse(response, status, content) {
  response.status(status).json(content);
}

function formatTrip(trip) {
  return {
    _id: trip._id,
    order: trip.order,
    code: trip.code,
    name: trip.name,
    image: trip.image,
    alt: trip.alt,
    date: trip.date,
    summary: trip.summary,
    description: trip.description,
    details: trip.details,
  };
}

function getTripCode(request) {
  return request.params.tripCode?.trim().toLowerCase();
}

function buildTripPayload(body) {
  const requiredTextFields = [
    "code",
    "name",
    "image",
    "alt",
    "date",
    "summary",
    "description",
    "details",
  ];
  const payload = {};
  const errors = [];
  const order = Number(body.order);

  if (!Number.isInteger(order) || order < 1) {
    errors.push("Order must be a whole number greater than 0.");
  } else {
    payload.order = order;
  }

  for (const field of requiredTextFields) {
    const value = String(body[field] ?? "").trim();

    if (!value) {
      errors.push(`${field} is required.`);
      continue;
    }

    payload[field] = field === "code" ? value.toLowerCase() : value;
  }

  return { errors, payload };
}

function isDuplicateCodeError(error) {
  return error?.code === 11000;
}

async function tripsList(_request, response) {
  try {
    const trips = await Trip.find().sort({ order: 1 }).lean();
    sendJsonResponse(response, 200, trips.map(formatTrip));
  } catch (_error) {
    sendJsonResponse(response, 500, {
      message: "Sorry, trips are not available right now.",
    });
  }
}

async function tripsFindByCode(request, response) {
  const tripCode = getTripCode(request);

  if (!tripCode) {
    sendJsonResponse(response, 400, {
      message: "A trip code is required.",
    });
    return;
  }

  try {
    const trip = await Trip.findOne({ code: tripCode }).lean();

    if (!trip) {
      sendJsonResponse(response, 404, {
        message: `Trip code '${tripCode}' was not found.`,
      });
      return;
    }

    sendJsonResponse(response, 200, formatTrip(trip));
  } catch (_error) {
    sendJsonResponse(response, 500, {
      message: "Sorry, that trip is not available right now.",
    });
  }
}

async function tripsAdd(request, response) {
  const { errors, payload } = buildTripPayload(request.body);

  if (errors.length > 0) {
    sendJsonResponse(response, 400, {
      message: "Trip data is invalid.",
      errors,
    });
    return;
  }

  try {
    const createdTrip = await Trip.create(payload);
    sendJsonResponse(response, 201, formatTrip(createdTrip.toObject()));
  } catch (error) {
    if (isDuplicateCodeError(error)) {
      sendJsonResponse(response, 409, {
        message: `Trip code '${payload.code}' already exists.`,
      });
      return;
    }

    sendJsonResponse(response, 500, {
      message: "Sorry, the trip could not be created right now.",
    });
  }
}

async function tripsUpdateByCode(request, response) {
  const tripCode = getTripCode(request);

  if (!tripCode) {
    sendJsonResponse(response, 400, {
      message: "A trip code is required.",
    });
    return;
  }

  const { errors, payload } = buildTripPayload(request.body);

  if (errors.length > 0) {
    sendJsonResponse(response, 400, {
      message: "Trip data is invalid.",
      errors,
    });
    return;
  }

  try {
    const updatedTrip = await Trip.findOneAndUpdate({ code: tripCode }, payload, {
      returnDocument: "after",
      runValidators: true,
    }).lean();

    if (!updatedTrip) {
      sendJsonResponse(response, 404, {
        message: `Trip code '${tripCode}' was not found.`,
      });
      return;
    }

    sendJsonResponse(response, 200, formatTrip(updatedTrip));
  } catch (error) {
    if (isDuplicateCodeError(error)) {
      sendJsonResponse(response, 409, {
        message: `Trip code '${payload.code}' already exists.`,
      });
      return;
    }

    sendJsonResponse(response, 500, {
      message: "Sorry, the trip could not be updated right now.",
    });
  }
}

async function tripsDeleteByCode(request, response) {
  const tripCode = getTripCode(request);

  if (!tripCode) {
    sendJsonResponse(response, 400, {
      message: "A trip code is required.",
    });
    return;
  }

  try {
    const deletedTrip = await Trip.findOneAndDelete({ code: tripCode }).lean();

    if (!deletedTrip) {
      sendJsonResponse(response, 404, {
        message: `Trip code '${tripCode}' was not found.`,
      });
      return;
    }

    response.status(204).send();
  } catch (_error) {
    sendJsonResponse(response, 500, {
      message: "Sorry, the trip could not be deleted right now.",
    });
  }
}

module.exports = {
  tripsList,
  tripsFindByCode,
  tripsAdd,
  tripsUpdateByCode,
  tripsDeleteByCode,
};
