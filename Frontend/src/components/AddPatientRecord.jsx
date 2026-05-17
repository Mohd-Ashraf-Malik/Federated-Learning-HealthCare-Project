import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../services/api.js";

const emptyForm = {
  symptoms: "",
  diagnosis: "",
  treatment: "",
  testResults: "",
  notes: "",
  recordDate: ""
};

const AddPatientRecord = () => {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    apiRequest(`/api/v1/patients/${patientId}`)
      .then((response) => setPatient(response.data))
      .catch((error) => setMessage(error.message));
  }, [patientId]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setIsSaving(true);

    try {
      await apiRequest("/api/v1/patient-records", {
        method: "POST",
        body: {
          ...form,
          patientId,
          symptoms: form.symptoms.split(",").map((item) => item.trim()).filter(Boolean)
        }
      });

      navigate(`/patients/${patientId}`);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Clinical Record</p>
          <h1>Add record</h1>
          {patient ? <p className="muted">{patient.name} ({patient.patientCode})</p> : null}
        </div>
        <Link className="ghost-button link-button" to={`/patients/${patientId}`}>
          Back
        </Link>
      </header>

      <section className="form-card">
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            <span>Diagnosis</span>
            <input value={form.diagnosis} onChange={(event) => updateField("diagnosis", event.target.value)} required />
          </label>
          <label>
            <span>Record date</span>
            <input type="date" value={form.recordDate} onChange={(event) => updateField("recordDate", event.target.value)} />
          </label>
          <label>
            <span>Symptoms</span>
            <input value={form.symptoms} onChange={(event) => updateField("symptoms", event.target.value)} placeholder="fever, cough" />
          </label>
          <label>
            <span>Treatment</span>
            <input value={form.treatment} onChange={(event) => updateField("treatment", event.target.value)} />
          </label>
          <label>
            <span>Test results</span>
            <textarea rows="3" value={form.testResults} onChange={(event) => updateField("testResults", event.target.value)} />
          </label>
          <label>
            <span>Notes</span>
            <textarea rows="3" value={form.notes} onChange={(event) => updateField("notes", event.target.value)} />
          </label>
          <div className="form-actions">
            <button className="primary-button" type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : "Save record"}
            </button>
          </div>
        </form>
        {message ? <p className="message error">{message}</p> : null}
      </section>
    </main>
  );
};

export default AddPatientRecord;
