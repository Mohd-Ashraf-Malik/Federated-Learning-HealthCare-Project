import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api.js";

const DoctorDashboard = () => {
  const [summary, setSummary] = useState({
    patients: 0,
    records: 0
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const [patients, records] = await Promise.all([
          apiRequest("/api/v1/patients"),
          apiRequest("/api/v1/patient-records")
        ]);

        setSummary({
          patients: patients.data.length,
          records: records.data.length
        });
      } catch (error) {
        setMessage(error.message);
      }
    };

    loadSummary();
  }, []);

  return (
    <main className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Doctor Dashboard</p>
          <h1>Patient workspace</h1>
        </div>
        <Link className="primary-button link-button" to="/patients">
          Search patients
        </Link>
      </header>

      {message ? <p className="message error">{message}</p> : null}

      <section className="metric-grid">
        <article className="metric-card">
          <span>Visible patients</span>
          <strong>{summary.patients}</strong>
        </article>
        <article className="metric-card">
          <span>Patient records</span>
          <strong>{summary.records}</strong>
        </article>
      </section>

      <section className="workflow-card">
        <Link to="/patients">1. Search patient</Link>
        <Link to="/patients">2. View patient details</Link>
        <Link to="/patients">3. Add patient record</Link>
      </section>
    </main>
  );
};

export default DoctorDashboard;
