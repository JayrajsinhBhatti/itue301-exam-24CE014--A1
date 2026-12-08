const NodeCache = require("node-cache");
const Doctor = require("../models/Doctor");

const doctorCache = new NodeCache({ stdTTL: 60 });
const CACHE_KEY = "doctors:all";

const getDoctors = async (req, res, next) => {
  try {
    const cachedDoctors = doctorCache.get(CACHE_KEY);
    if (cachedDoctors) {
      res.set("X-Cache", "HIT");
      return res.status(200).json({
        success: true,
        count: cachedDoctors.length,
        doctors: cachedDoctors,
      });
    }

    const doctors = await Doctor.find().lean();
    doctorCache.set(CACHE_KEY, doctors);

    res.set("X-Cache", "MISS");
    return res.status(200).json({
      success: true,
      count: doctors.length,
      doctors,
    });
  } catch (error) {
    next(error);
  }
};

const toggleDoctorAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    if (typeof req.body?.isAvailable === "boolean") {
      doctor.isAvailable = req.body.isAvailable;
    } else {
      doctor.isAvailable = !doctor.isAvailable;
    }

    await doctor.save();
    doctorCache.del(CACHE_KEY);

    return res.status(200).json({
      success: true,
      message: "Doctor availability updated",
      doctor,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDoctors, toggleDoctorAvailability };
