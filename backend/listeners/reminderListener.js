const appointmentEvents = require("../events/appointmentEvents");

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

appointmentEvents.on("appointment-booked", async (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload || {};
    const formattedDate = date
      ? new Date(date).toISOString().split("T")[0]
      : "unknown-date";

    console.log(
      `[REMINDER] start ${new Date().toISOString()} | Appointment ${appointmentNo} with ${doctorName} on ${formattedDate} at ${timeSlot}`
    );

    await delay(2000);

    console.log(
      `[REMINDER] done ${new Date().toISOString()} | SMS reminder simulated for ${appointmentNo}`
    );
  } catch (error) {
    console.error(
      `[REMINDER] error ${new Date().toISOString()} | ${error.message}`
    );
  }
});
