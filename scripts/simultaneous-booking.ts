const apiBaseUrl = process.env.API_BASE_URL ?? "http://localhost:7000/api";
const token = process.env.TEST_AUTH_TOKEN;

if (!token) {
  throw new Error("Set TEST_AUTH_TOKEN to a valid login token before running this test");
}

const nextDay = new Date();
nextDay.setDate(nextDay.getDate() + 1);
const localDate = [
  nextDay.getFullYear().toString().padStart(4, "0"),
  (nextDay.getMonth() + 1).toString().padStart(2, "0"),
  nextDay.getDate().toString().padStart(2, "0"),
].join("-");
const date = process.env.TEST_BOOKING_DATE ?? localDate;
const headers = { Authorization: `Bearer ${token}` };

const availabilityResponse = await fetch(
  `${apiBaseUrl}/appointments/available-slots?date=${encodeURIComponent(date)}`,
  { headers },
);
const availability: unknown = await availabilityResponse.json();

if (!availabilityResponse.ok) {
  throw new Error(`Could not load available slots (HTTP ${availabilityResponse.status})`);
}

if (
  typeof availability !== "object" ||
  availability === null ||
  !("slots" in availability) ||
  !Array.isArray(availability.slots) ||
  !availability.slots.every((slot: unknown) => typeof slot === "string")
) {
  throw new Error("The available-slots response did not contain a valid slots list");
}

const timeSlot = availability.slots[0];
if (typeof timeSlot !== "string") {
  throw new Error(`No available slots for ${date}; choose a different future date`);
}

const requestBody = JSON.stringify({ date, timeSlot });
const bookSlot = () =>
  fetch(`${apiBaseUrl}/appointments`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: requestBody,
  });

const [firstResponse, secondResponse] = await Promise.all([bookSlot(), bookSlot()]);
console.log(`First booking response: HTTP ${firstResponse.status}`);
console.log(`Second booking response: HTTP ${secondResponse.status}`);

const statuses = [firstResponse.status, secondResponse.status].sort();
if (statuses[0] !== 201 || statuses[1] !== 409) {
  console.error("Expected exactly one booking success (201) and one conflict (409).");
  process.exitCode = 1;
} else {
  console.log(`PASS: only one request booked ${date} at ${timeSlot}.`);
}
