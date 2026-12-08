export default function DoctorPanel() {
  return (
    <section
      style={{
        maxWidth: "760px",
        margin: "2rem auto",
        padding: "1.75rem",
        backgroundColor: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: "12px",
        boxShadow: "0 2px 8px rgba(15, 23, 42, 0.05)",
      }}
    >
      <h1 style={{ margin: "0 0 0.5rem", color: "#0f172a" }}>Doctor Panel</h1>
      <p style={{ margin: 0, color: "#475569", lineHeight: 1.6 }}>
        Appointment status updates placeholder: doctors can advance visits
        through <strong>booked → checked-in → in-consultation → completed</strong>{" "}
        via <code>PATCH /api/v1/appointments/:id/status</code>.
      </p>
    </section>
  );
}
