import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api.js";

const DoctorPatients = () => {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const loadPatients = async (searchValue = search) => {
    const params = new URLSearchParams();
    if (searchValue.trim()) params.set("search", searchValue.trim());

    const response = await apiRequest(`/api/v1/patients${params.toString() ? `?${params}` : ""}`);
    setPatients(response.data);
  };

  useEffect(() => {
    loadPatients("").catch((error) => setMessage(error.message));
  }, []);

  const handleSearch = async (event) => {
    event.preventDefault();
    setMessage("");

    try {
      await loadPatients(search);
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <main className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Patient Search</p>
          <h1>Patients</h1>
        </div>
      </header>

      <section className="table-card">
        <form className="filter-row" onSubmit={handleSearch}>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by patient name or code"
          />
          <button className="primary-button" type="submit">
            Search
          </button>
        </form>

        {message ? <p className="message error">{message}</p> : null}

        <table>
          <thead>
            <tr>
              <th>Patient</th>
              <th>Hospital</th>
              <th>Age/Gender</th>
              <th>Phone</th>
              <th>Action</th>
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
                  <Link className="table-link" to={`/patients/${patient._id}`}>
                    View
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

export default DoctorPatients;
