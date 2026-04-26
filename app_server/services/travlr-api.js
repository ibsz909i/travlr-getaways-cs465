function buildApiUrl(request, pathName) {
  const host = request.get("host");
  return new URL(pathName, `${request.protocol}://${host}`);
}

async function readApiJson(request, pathName) {
  const apiResponse = await fetch(buildApiUrl(request, pathName));
  const content = await apiResponse.json().catch(() => null);

  if (!apiResponse.ok) {
    const message =
      content?.message ||
      `The request to ${pathName} failed with status ${apiResponse.status}.`;
    const error = new Error(message);
    error.status = apiResponse.status;
    throw error;
  }

  return content;
}

function formatTripForView(trip) {
  return {
    name: trip.name,
    imagePath: `/images/${trip.image}`,
    alt: trip.alt,
    date: trip.date,
    summary: trip.summary,
    description: trip.description,
    details: trip.details,
  };
}

async function fetchTrips(request) {
  const trips = await readApiJson(request, "/api/trips");
  return trips.map(formatTripForView);
}

module.exports = {
  fetchTrips,
};
