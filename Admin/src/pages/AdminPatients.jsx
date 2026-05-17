import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../utils/api.js";

const emptyForm = {
  hospitalId: "",
  patientCode: "",
  name: "",
  age: "",
  gender: "MALE",
  phone: "",
  bloodGroup: "B+"
};

const AdminPatients = () => {
  const [patients, setPatients] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [filters, setFilters] = useState({ search: "", hospitalId: "" });
  const [editingId, setEditingId] = useState("");
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const activeHospitals = useMemo(() => hospitals.filter((hospital) => hospital.isActive), [hospitals]);

  const loadHospitals = async () => {
    const response = await apiRequest("/api/v1/hospitals");
    setHospitals(response.data);
    setForm((current) => ({ ...current, hospitalId: current.hospitalId || response.data[0]?._id || "" }));
  };

  const loadPatients = async () => {
    const params = new URLSearchParams();
    if (filters.search.trim()) params.set("search", filters.search.trim());
    if (filters.hospitalId) params.set("hospitalId", filters.hospitalId);

    const response = await apiRequest(`/api/v1/patients${params.toString() ? `?${params}` : ""}`);
    setPatients(response.data);
  };

  useEffect(() => {
    loadHospitals().catch((error) => setMessage(error.message));
  }, []);

  useEffect(() => {
    loadPatients().catch((error) => setMessage(error.message));
  }, [filters]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const resetForm = () => {
    setEditingId("");
    setForm({
      ...emptyForm,
      hospitalId: activeHospitals[0]?._id || ""
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setIsSaving(true);

    const payload = {
      ...form,
      age: Number(form.age)
    };

    try {
      if (editingId) {
        await apiRequest(`/api/v1/patients/${editingId}`, {
          method: "PATCH",
          body: payload
        });
        setMessage("Patient updated successfully.");
      } else {
        await apiRequest("/api/v1/patients", {
          method: "POST",
          body: payload
        });
        setMessage("Patient created successfully.");
      }

      resetForm();
      await loadPatients();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const editPatient = (patient) => {
    setEditingId(patient._id);
    setForm({
      hospitalId: patient.hospital?._id || "",
      patientCode: patient.patientCode || "",
      name: patient.name || "",
      age: String(patient.age || ""),
      gender: patient.gender || "MALE",
      phone: patient.phone || "",
      bloodGroup: patient.bloodGroup || "B+"
    });
  };

  const deletePatient = async (patientId) => {
    setMessage("");

    try {
      await apiRequest(`/api/v1/patients/${patientId}`, { method: "DELETE" });
      setMessage("Patient deleted successfully.");
      await loadPatients();
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <main className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Patient Registry</p>
          <h1>Patients</h1>
        </div>
      </header>

      <section className="form-card">
        <h2>{editingId ? "Edit patient" : "Add patient"}</h2>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            <span>Hospital</span>
            <select value={form.hospitalId} onChange={(event) => updateField("hospitalId", event.target.value)} required>
              {activeHospitals.map((hospital) => (
                <option key={hospital._id} value={hospital._id}>{hospital.name} ({hospital.branchCode})</option>
              ))}
            </select>
          </label>
          <label>
            <span>Patient code</span>
            <input value={form.patientCode} onChange={(event) => updateField("patientCode", event.target.value)} required />
          </label>
          <label>
            <span>Name</span>
            <input value={form.name} onChange={(event) => updateField("name", event.target.value)} required />
          </label>
          <label>
            <span>Age</span>
            <input type="number" min="0" max="130" value={form.age} onChange={(event) => updateField("age", event.target.value)} required />
          </label>
          <label>
            <span>Gender</span>
            <select value={form.gender} onChange={(event) => updateField("gender", event.target.value)}>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </label>
          <label>
            <span>Blood group</span>
            <select value={form.bloodGroup} onChange={(event) => updateField("bloodGroup", event.target.value)}>
              {["A+","A-","B+","B-","AB+","AB-","O+","O-"].map((group) => (
                <option key={group} value={group}>{group}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Phone</span>
            <input value={form.phone} onChange={(event) => updateField("phone", event.target.value)} />
          </label>
          <div className="form-actions">
            <button className="primary-button" type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : editingId ? "Update" : "Create"}
            </button>
            {editingId ? <button className="ghost-button" type="button" onClick={resetForm}>Cancel</button> : null}
          </div>
        </form>
        {message ? <p className="message info">{message}</p> : null}
      </section>

      <section className="table-card">
        <div className="filter-row">
          <input
            value={filters.search}
            onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))}
            placeholder="Search patient"
          />
          <select
            value={filters.hospitalId}
            onChange={(event) => setFilters((current) => ({ ...current, hospitalId: event.target.value }))}
          >
            <option value="">All hospitals</option>
            {hospitals.map((hospital) => (
              <option key={hospital._id} value={hospital._id}>{hospital.branchCode}</option>
            ))}
          </select>
        </div>

        <table>
          <thead>
            <tr>
              <th>Patient</th>
              <th>Hospital</th>
              <th>Age/Gender</th>
              <th>Phone</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((patient) => (
              <tr key={patient._id}>
                <td>
                  <strong>{patient.name}</strong>
                  <small>{patient.patientCode}</small>
                </td>
                <td>{patient.hospital?.branchCode || "N/A"}</td>
                <td>{patient.age} / {patient.gender}</td>
                <td>{patient.phone || "N/A"}</td>
                <td className="table-actions">
                  <button type="button" onClick={() => editPatient(patient)}>Edit</button>
                  <button type="button" onClick={() => deletePatient(patient._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
};

export default AdminPatients;
