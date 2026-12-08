import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppointmentCard from "../components/AppointmentCard";
import { AuthContext } from "../context/AuthContext";
import { API_URL } from "../services/api";
import "./MyAppointmentsPage.css";

export default function MyAppointmentsPage() {
  const { token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelError, setCancelError] = useState("");

  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  useEffect(() => {
    const fetchAppointments = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${API_URL}/appointments/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          logout();
          navigate("/", { replace: true });
          return;
        }

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Request failed");
        }

        setAppointments(data.appointments || []);
      } catch {
        setError("Unable to load your appointments. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    setCancelError("");
    const appointment = appointments.find(
      (a) => a.appointmentNo === appointmentNo
    );
    if (!appointment) return;

    try {
      const response = await fetch(
        `${API_URL}/appointments/${appointment._id}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Cancellation failed");
      }

      setAppointments((previous) =>
        previous.map((item) =>
          item.appointmentNo === appointmentNo
            ? {
                ...item,
                ...data.appointment,
                doctorId: data.appointment.doctorId || item.doctorId,
              }
            : item
        )
      );
    } catch (err) {
      setCancelError(err.message || "Unable to cancel appointment.");
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === "All" || a.status === statusFilter) &&
      (typeFilter === "All" || a.visitType === typeFilter)
  );

  return (
    <section className="appointments-page">
      <div className="appointments-header">
        <div>
          <h1 className="appointments-title">My Appointments</h1>
          <p className="appointments-subtitle">
            View, filter, and manage your scheduled clinic visits.
          </p>
        </div>

        <div className="filters-bar">
          <div className="filter-control">
            <label htmlFor="status-filter">Status</label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All</option>
              <option value="booked">booked</option>
              <option value="checked-in">checked-in</option>
              <option value="in-consultation">in-consultation</option>
              <option value="completed">completed</option>
              <option value="cancelled">cancelled</option>
            </select>
          </div>

          <div className="filter-control">
            <label htmlFor="type-filter">Visit Type</label>
            <select
              id="type-filter"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="All">All</option>
              <option value="in-person">in-person</option>
              <option value="video">video</option>
            </select>
          </div>
        </div>
      </div>

      {cancelError && (
        <div className="alert-error" role="alert">
          {cancelError}
        </div>
      )}

      {loading && (
        <div className="state-box" role="status">
          Loading your appointments...
        </div>
      )}

      {!loading && error && (
        <div className="alert-error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && filteredAppointments.length === 0 && (
        <div className="state-box">No appointments match the selected filters.</div>
      )}

      {!loading && !error && filteredAppointments.length > 0 && (
        <div className="appointments-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id || appt.appointmentNo}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || "Doctor"}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
