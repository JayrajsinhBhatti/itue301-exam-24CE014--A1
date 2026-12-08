import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { API_URL } from "../services/api";
import "./BookAppointmentPage.css";

const ALLOWED_TIME_SLOTS = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
];

export default function BookAppointmentPage() {
  const { token } = useContext(AuthContext);

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [timeSlot, setTimeSlot] = useState("09:00");
  const [visitType, setVisitType] = useState("in-person");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successInfo, setSuccessInfo] = useState(null);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await fetch(`${API_URL}/doctors`);
        const data = await response.json();
        if (response.ok) {
          const availableDoctors = (data.doctors || []).filter(
            (doc) => doc.isAvailable
          );
          setDoctors(availableDoctors);
          if (availableDoctors.length > 0) {
            setDoctorId(availableDoctors[0]._id);
          }
        } else {
          setError(data.message || "Unable to load doctors");
        }
      } catch {
        setError("Unable to load doctors. Please try again.");
      } finally {
        setLoadingDoctors(false);
      }
    };

    fetchDoctors();
  }, []);

  // Derive payable fee directly during render (not stored in state)
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === "video"
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessInfo(null);
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/appointments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId,
          date,
          timeSlot,
          visitType,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || "Failed to book appointment");
        return;
      }

      setSuccessInfo({
        appointmentNo: data.appointment?.appointmentNo,
        message: data.message || "Appointment booked successfully",
      });
    } catch {
      setError("Network error while booking appointment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="book-page">
      <div className="book-card">
        <h1 className="book-title">Book an Appointment</h1>
        <p className="book-subtitle">
          Choose an available specialist, slot, and visit type.
        </p>

        {loadingDoctors ? (
          <p className="loading-text">Loading available doctors...</p>
        ) : (
          <form onSubmit={handleSubmit} className="book-form">
            <div className="form-group">
              <label htmlFor="doctor">Doctor</label>
              <select
                id="doctor"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                required
              >
                {doctors.length === 0 ? (
                  <option value="">No available doctors</option>
                ) : (
                  doctors.map((doc) => (
                    <option key={doc._id} value={doc._id}>
                      {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="date">Date</label>
                <input
                  id="date"
                  type="date"
                  value={date}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="timeSlot">Time Slot</label>
                <select
                  id="timeSlot"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  required
                >
                  {ALLOWED_TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="visitType">Visit Type</label>
              <select
                id="visitType"
                value={visitType}
                onChange={(e) => setVisitType(e.target.value)}
                required
              >
                <option value="in-person">In-Person (100% fee)</option>
                <option value="video">Video Consultation (80% fee)</option>
              </select>
            </div>

            <div className="fee-banner">
              Payable fee: ₹{payableFee !== null ? payableFee : "___"}
            </div>

            {error && (
              <div className="alert-error" role="alert">
                {error}
              </div>
            )}

            {successInfo && (
              <div className="alert-success" role="status">
                <strong>{successInfo.message}</strong>
                {successInfo.appointmentNo && (
                  <span>
                    {" "}
                    — Appointment No: <code>{successInfo.appointmentNo}</code>
                  </span>
                )}
              </div>
            )}

            <button
              type="submit"
              className="book-btn"
              disabled={submitting || doctors.length === 0}
            >
              {submitting ? "Booking..." : "Confirm Booking"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
