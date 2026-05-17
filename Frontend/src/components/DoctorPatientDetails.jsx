import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../services/api.js";

const formatDate = (date) => {
  if (!date) return "N/A";
  return new Date(date).toLocaleDateString();
};

const DoctorPatientDetails = () => {
  const { patientId } = useParams();
  const [patient, setPatient] = useState(null);
  const [records, setRecords] = useState([]);
  const [message, setMessage] = useState("");

  const loadDetails = async () => {
    const [patientResponse, recordResponse] = await Promise.all([
      apiRequest(`/api/v1/patients/${patientId}`),
      apiRequest(`/api/v1/patient-records?patientId=${patientId}`)
    ]);

    setPatient(patientResponse.data);
    setRecords(recordResponse.data);
  };

  useEffect(() => {
    loadDetails().catch((error) => setMessage(error.message));
  }, [patientId]);

  if (!patient && !message) {
    return (
      <main className="page">
        <p className="message info">Loading patient details...</p>
      </main>
    );
  }

  return (
    <main className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Patient Details</p>
          <h1>{patient?.name || "Patient"}</h1>
        </div>
        {patient ? (
          <Link className="primary-button link-button" to={`/patients/${patient._id}/add-record`}>
            Add record
          </Link>
        ) : null}
      </header>

      {message ? <p className="message error">{message}</p> : null}

      {patient ? (
        <section className="detail-grid">
          <article className="detail-card">
            <span>Patient code</span>
            <strong>{patient.patientCode}</strong>
          </article>
          <article className="detail-card">
            <span>Hospital</span>
            <strong>{patient.hospital?.name || "N/A"}</strong>
          </article>
          <article className="detail-card">
            <span>Age / Gender</span>
            <strong>{patient.age} / {patient.gender}</strong>
          </article>
          <article className="detail-card">
            <span>Blood group</span>
            <strong>{patient.bloodGroup || "N/A"}</strong>
          </article>
        </section>
      ) : null}

      <section className="table-card">
        <div className="section-heading">
          <h2>Clinical records</h2>
        </div>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Diagnosis</th>
              <th>Treatment</th>
              <th>Doctor</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr key={record._id}>
                <td>{formatDate(record.recordDate)}</td>
                <td>
                  <strong>{record.diagnosis}</strong>
                  <small>{record.symptoms?.join(", ") || "No symptoms added"}</small>
                </td>
                <td>{record.treatment || "N/A"}</td>
                <td>{record.doctor?.fullname || "N/A"}</td>
                <td className="table-actions">
                  <Link className="table-link" to={`/records/${record._id}/edit`}>
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
};

export default DoctorPatientDetails;
