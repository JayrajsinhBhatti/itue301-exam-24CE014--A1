const mongoose = require("mongoose");
const { ALLOWED_TIME_SLOTS } = require("../models/Appointment");

const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid or missing doctorId",
    });
  }

  if (!date) {
    return res.status(400).json({
      success: false,
      message: "Appointment date is required",
    });
  }

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({
      success: false,
      message: "Invalid appointment date",
    });
  }

  const appointmentDateUTC = new Date(
    Date.UTC(
      parsedDate.getUTCFullYear(),
      parsedDate.getUTCMonth(),
      parsedDate.getUTCDate()
    )
  );
  const now = new Date();
  const todayUTC = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );

  if (appointmentDateUTC < todayUTC) {
    return res.status(400).json({
      success: false,
      message: "Appointment date cannot be in the past",
    });
  }

  if (!timeSlot || !ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `Invalid timeSlot. Allowed slots: ${ALLOWED_TIME_SLOTS.join(", ")}`,
    });
  }

  if (!visitType || !["in-person", "video"].includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: "visitType must be either 'in-person' or 'video'",
    });
  }

  next();
};

module.exports = validateAppointment;
