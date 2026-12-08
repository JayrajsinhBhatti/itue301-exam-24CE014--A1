const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const generateAppointmentNo = require("../utils/generateAppointmentNo");
const appointmentEvents = require("../events/appointmentEvents");

const NEXT_STATUS = {
  booked: "checked-in",
  "checked-in": "in-consultation",
  "in-consultation": "completed",
};

const normalizeToMidnightUTC = (dateInput) => {
  const parsed = new Date(dateInput);
  return new Date(
    Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate())
  );
};

const bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(400).json({
        success: false,
        message: "Selected doctor does not exist",
      });
    }

    if (!doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: "Selected doctor is currently unavailable",
      });
    }

    const normalizedDate = normalizeToMidnightUTC(date);

    const existingAppointment = await Appointment.findOne({
      doctorId,
      date: normalizedDate,
      timeSlot,
      status: { $ne: "cancelled" },
    });

    if (existingAppointment) {
      return res.status(409).json({
        success: false,
        message: "This doctor already has an appointment in this time slot.",
      });
    }

    const fee =
      visitType === "video"
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    let savedAppointment = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const appointmentNo = generateAppointmentNo();
        savedAppointment = await Appointment.create({
          appointmentNo,
          patientId: req.user.id,
          doctorId,
          date: normalizedDate,
          timeSlot,
          visitType,
          fee,
          status: "booked",
        });
        break;
      } catch (err) {
        if (err.code === 11000 && err.keyPattern?.appointmentNo && attempt < 2) {
          continue;
        }
        throw err;
      }
    }

    appointmentEvents.emit("appointment-booked", {
      appointmentNo: savedAppointment.appointmentNo,
      doctorName: doctor.name,
      date: savedAppointment.date,
      timeSlot: savedAppointment.timeSlot,
    });

    return res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      appointment: savedAppointment,
    });
  } catch (error) {
    next(error);
  }
};

const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate("doctorId", "name specialization");

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    next(error);
  }
};

const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You can only cancel your own appointments",
      });
    }

    if (appointment.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: "Only appointments with status 'booked' can be cancelled",
      });
    }

    appointment.status = "cancelled";
    await appointment.save();
    await appointment.populate("doctorId", "name specialization");

    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully",
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

const updateAppointmentStatus = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    const expectedNext = NEXT_STATUS[appointment.status];
    if (!expectedNext) {
      return res.status(400).json({
        success: false,
        message: `Cannot advance status from '${appointment.status}'`,
      });
    }

    if (req.body?.status && req.body.status !== expectedNext) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${appointment.status}' to '${req.body.status}'. Next allowed status is '${expectedNext}'`,
      });
    }

    appointment.status = expectedNext;
    await appointment.save();

    return res.status(200).json({
      success: true,
      message: "Appointment status updated successfully",
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus,
};
