import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../services/api.js";

const EditPatientRecord = () => {
  const { recordId } = useParams();
  const navigate = useNavigate();
  const [patientId, setPatientId] = useState("");
  const [form, setForm] = useState({
    symptoms: "",
    diagnosis: "",
    treatment: "",
    testResults: "",
    notes: "",
    recordDate: ""
  });
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadRecord = async () => {
      const response = await apiRequest(`/api/v1/patient-records/${recordId}`);
      const record = response.data;
      setPatientId(record.patient?._id || "");
      setForm({
        symptoms: record.symptoms?.join(", ") || "",
        diagnosis: record.diagnosis || "",
        treatment: record.treatment || "",
        testResults: record.testResults || "",
        notes: record.notes || "",
        recordDate: record.recordDate ? record.recordDate.slice(0, 10) : ""
      });
    };

    loadRecord().catch((error) => setMessage(error.message));
  }, [recordId]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setIsSaving(true);

    try {
      await apiRequest(`/api/v1/patient-records/${recordId}`, {
        method: "PATCH",
        body: {
          ...form,
          symptoms: form.symptoms.split(",").map((item) => item.trim()).filter(Boolean)
        }
      });

      navigate(patientId ? `/patients/${patientId}` : "/patients");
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
          <h1>Edit record</h1>
        </div>
        <Link className="ghost-button link-button" to={patientId ? `/patients/${patientId}` : "/patients"}>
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
            <input value={form.symptoms} onChange={(event) => updateField("symptoms", event.target.value)} />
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
              {isSaving ? "Saving..." : "Update record"}
            </button>
          </div>
        </form>
        {message ? <p className="message error">{message}</p> : null}
      </section>
    </main>
  );
};

export default EditPatientRecord;
