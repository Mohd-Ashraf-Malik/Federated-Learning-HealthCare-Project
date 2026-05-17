import { useEffect, useState } from "react";
import { apiRequest } from "../utils/api.js";

const emptyForm = {
  fullname: "",
  username: "",
  email: "",
  password: "123456",
  role: "DOCTOR"
};

const AdminDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const loadDoctors = async () => {
    const response = await apiRequest("/api/v1/admin/doctors");
    setDoctors(response.data);
  };

  useEffect(() => {
    loadDoctors().catch((error) => setMessage(error.message));
  }, []);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setIsSaving(true);

    try {
      await apiRequest("/api/v1/auth/register", {
        method: "POST",
        body: form
      });
      setForm(emptyForm);
      setMessage("Doctor created successfully.");
      await loadDoctors();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const toggleDoctor = async (doctor) => {
    setMessage("");

    try {
      await apiRequest(`/api/v1/admin/users/${doctor._id}`, {
        method: "PATCH",
        body: { isActive: !doctor.isActive }
      });
      setMessage("Doctor status updated.");
      await loadDoctors();
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <main className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Clinical Users</p>
          <h1>Doctors</h1>
        </div>
      </header>

      <section className="form-card">
        <h2>Add doctor</h2>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            <span>Full name</span>
            <input value={form.fullname} onChange={(event) => updateField("fullname", event.target.value)} required />
          </label>
          <label>
            <span>Username</span>
            <input value={form.username} onChange={(event) => updateField("username", event.target.value)} required />
          </label>
          <label>
            <span>Email</span>
            <input type="email" value={form.email} onChange={(event) => updateField("email", event.target.value)} required />
          </label>
          <label>
            <span>Password</span>
            <input type="password" value={form.password} onChange={(event) => updateField("password", event.target.value)} required />
          </label>
          <div className="form-actions">
            <button className="primary-button" type="submit" disabled={isSaving}>
              {isSaving ? "Creating..." : "Create doctor"}
            </button>
          </div>
        </form>
        {message ? <p className="message info">{message}</p> : null}
      </section>

      <section className="table-card">
        <table>
          <thead>
            <tr>
              <th>Doctor</th>
              <th>Email</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {doctors.map((doctor) => (
              <tr key={doctor._id}>
                <td>
                  <strong>{doctor.fullname}</strong>
                  <small>{doctor.username}</small>
                </td>
                <td>{doctor.email}</td>
                <td>
                  <span className={doctor.isActive ? "status active" : "status inactive"}>
                    {doctor.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="table-actions">
                  <button type="button" onClick={() => toggleDoctor(doctor)}>
                    {doctor.isActive ? "Disable" : "Enable"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
};

export default AdminDoctors;
