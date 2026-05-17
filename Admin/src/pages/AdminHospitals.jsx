import { useEffect, useState } from "react";
import { apiRequest } from "../utils/api.js";

const emptyForm = {
  name: "",
  branchCode: "",
  location: "",
  address: "",
  contactNumber: ""
};

const AdminHospitals = () => {
  const [hospitals, setHospitals] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const loadHospitals = async () => {
    const response = await apiRequest("/api/v1/hospitals");
    setHospitals(response.data);
  };

  useEffect(() => {
    loadHospitals().catch((error) => setMessage(error.message));
  }, []);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setIsSaving(true);

    try {
      if (editingId) {
        await apiRequest(`/api/v1/hospitals/${editingId}`, {
          method: "PATCH",
          body: form
        });
        setMessage("Hospital updated successfully.");
      } else {
        await apiRequest("/api/v1/hospitals", {
          method: "POST",
          body: form
        });
        setMessage("Hospital created successfully.");
      }

      resetForm();
      await loadHospitals();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const editHospital = (hospital) => {
    setEditingId(hospital._id);
    setForm({
      name: hospital.name || "",
      branchCode: hospital.branchCode || "",
      location: hospital.location || "",
      address: hospital.address || "",
      contactNumber: hospital.contactNumber || ""
    });
  };

  const disableHospital = async (hospitalId) => {
    setMessage("");

    try {
      await apiRequest(`/api/v1/hospitals/${hospitalId}`, { method: "DELETE" });
      setMessage("Hospital disabled successfully.");
      await loadHospitals();
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <main className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Hospital Branches</p>
          <h1>Hospitals</h1>
        </div>
      </header>

      <section className="form-card">
        <h2>{editingId ? "Edit hospital" : "Create hospital"}</h2>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            <span>Name</span>
            <input value={form.name} onChange={(event) => updateField("name", event.target.value)} required />
          </label>
          <label>
            <span>Branch code</span>
            <input value={form.branchCode} onChange={(event) => updateField("branchCode", event.target.value)} required />
          </label>
          <label>
            <span>Location</span>
            <input value={form.location} onChange={(event) => updateField("location", event.target.value)} required />
          </label>
          <label>
            <span>Address</span>
            <input value={form.address} onChange={(event) => updateField("address", event.target.value)} />
          </label>
          <label>
            <span>Contact number</span>
            <input value={form.contactNumber} onChange={(event) => updateField("contactNumber", event.target.value)} />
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
        <table>
          <thead>
            <tr>
              <th>Branch</th>
              <th>Location</th>
              <th>Contact</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {hospitals.map((hospital) => (
              <tr key={hospital._id}>
                <td>
                  <strong>{hospital.name}</strong>
                  <small>{hospital.branchCode}</small>
                </td>
                <td>{hospital.location}</td>
                <td>{hospital.contactNumber || "N/A"}</td>
                <td>
                  <span className={hospital.isActive ? "status active" : "status inactive"}>
                    {hospital.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="table-actions">
                  <button type="button" onClick={() => editHospital(hospital)}>Edit</button>
                  <button type="button" onClick={() => disableHospital(hospital._id)}>Disable</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
};

export default AdminHospitals;
