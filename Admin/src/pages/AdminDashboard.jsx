import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../utils/api.js";

const AdminDashboard = () => {
  const [summary, setSummary] = useState({
    hospitals: 0,
    doctors: 0,
    patients: 0,
    trainingJobs: 0,
    modelVersions: 0
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const [hospitals, doctors, patients, jobs, versions] = await Promise.all([
          apiRequest("/api/v1/hospitals"),
          apiRequest("/api/v1/admin/doctors"),
          apiRequest("/api/v1/patients"),
          apiRequest("/api/v1/model-training/jobs"),
          apiRequest("/api/v1/model-training/versions")
        ]);

        setSummary({
          hospitals: hospitals.data.length,
          doctors: doctors.data.length,
          patients: patients.data.length,
          trainingJobs: jobs.data.length,
          modelVersions: versions.data.length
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
          <p className="eyebrow">Admin Dashboard</p>
          <h1>College demo setup</h1>
        </div>
        <Link className="primary-button link-button" to="/hospitals">Start setup</Link>
      </header>

      {message ? <p className="message error">{message}</p> : null}

      <section className="metric-grid">
        <article className="metric-card">
          <span>Hospitals</span>
          <strong>{summary.hospitals}</strong>
        </article>
        <article className="metric-card">
          <span>Doctors</span>
          <strong>{summary.doctors}</strong>
        </article>
        <article className="metric-card">
          <span>Patients</span>
          <strong>{summary.patients}</strong>
        </article>
        <article className="metric-card">
          <span>Training jobs</span>
          <strong>{summary.trainingJobs}</strong>
        </article>
        <article className="metric-card">
          <span>Model versions</span>
          <strong>{summary.modelVersions}</strong>
        </article>
      </section>

      <section className="workflow-card">
        <Link to="/hospitals">1. Create 3 hospitals</Link>
        <Link to="/doctors">2. Add doctors</Link>
        <Link to="/patients">3. Add patients</Link>
        <Link to="/model-training">4. Create model training job and version</Link>
      </section>
    </main>
  );
};

export default AdminDashboard;
