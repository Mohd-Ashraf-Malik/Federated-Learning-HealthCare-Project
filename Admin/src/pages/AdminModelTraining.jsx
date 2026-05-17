import { useEffect, useState } from "react";
import { apiRequest } from "../utils/api.js";

const AdminModelTraining = () => {
  const [hospitals, setHospitals] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [versions, setVersions] = useState([]);
  const [jobForm, setJobForm] = useState({
    description: "Demo federated training round for hospital branches",
    hospitalsIncluded: [],
    status: "NOT_STARTED"
  });
  const [versionForm, setVersionForm] = useState({
    trainingJobId: "",
    versionName: "v1",
    accuracy: "0.91",
    loss: "0.18",
    status: "ACTIVE",
    notes: "Demo model version"
  });
  const [message, setMessage] = useState("");

  const loadData = async () => {
    const [hospitalResponse, jobResponse, versionResponse] = await Promise.all([
      apiRequest("/api/v1/hospitals"),
      apiRequest("/api/v1/model-training/jobs"),
      apiRequest("/api/v1/model-training/versions")
    ]);

    setHospitals(hospitalResponse.data);
    setJobs(jobResponse.data);
    setVersions(versionResponse.data);
    setVersionForm((current) => (
      current.trainingJobId || !jobResponse.data[0]?._id
        ? current
        : { ...current, trainingJobId: jobResponse.data[0]._id }
    ));
  };

  useEffect(() => {
    loadData().catch((error) => setMessage(error.message));
  }, []);

  const toggleHospital = (hospitalId) => {
    setJobForm((current) => {
      const exists = current.hospitalsIncluded.includes(hospitalId);
      return {
        ...current,
        hospitalsIncluded: exists
          ? current.hospitalsIncluded.filter((id) => id !== hospitalId)
          : [...current.hospitalsIncluded, hospitalId]
      };
    });
  };

  const createJob = async (event) => {
    event.preventDefault();
    setMessage("");

    try {
      await apiRequest("/api/v1/model-training/jobs", {
        method: "POST",
        body: jobForm
      });
      setMessage("Training job created successfully.");
      await loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const updateJobStatus = async (jobId, status) => {
    setMessage("");

    try {
      await apiRequest(`/api/v1/model-training/jobs/${jobId}`, {
        method: "PATCH",
        body: { status }
      });
      setMessage(`Training job moved to ${status}.`);
      await loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const createVersion = async (event) => {
    event.preventDefault();
    setMessage("");

    try {
      await apiRequest("/api/v1/model-training/versions", {
        method: "POST",
        body: {
          ...versionForm,
          accuracy: Number(versionForm.accuracy),
          loss: Number(versionForm.loss)
        }
      });
      setMessage("Model version created successfully.");
      await loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <main className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Federated Learning Demo</p>
          <h1>Model Training</h1>
        </div>
      </header>

      <section className="two-column">
        <article className="form-card">
          <h2>Create training job</h2>
          <form className="form-stack" onSubmit={createJob}>
            <label>
              <span>Description</span>
              <textarea
                rows="3"
                value={jobForm.description}
                onChange={(event) => setJobForm((current) => ({ ...current, description: event.target.value }))}
              />
            </label>

            <div className="checkbox-group">
              {hospitals.map((hospital) => (
                <label className="checkbox-row" key={hospital._id}>
                  <input
                    type="checkbox"
                    checked={jobForm.hospitalsIncluded.includes(hospital._id)}
                    onChange={() => toggleHospital(hospital._id)}
                  />
                  <span>{hospital.name} ({hospital.branchCode})</span>
                </label>
              ))}
            </div>

            <button className="primary-button" type="submit">Create job</button>
          </form>
        </article>

        <article className="form-card">
          <h2>Create model version</h2>
          <form className="form-grid" onSubmit={createVersion}>
            <label>
              <span>Training job</span>
              <select
                value={versionForm.trainingJobId}
                onChange={(event) => setVersionForm((current) => ({ ...current, trainingJobId: event.target.value }))}
                required
              >
                <option value="">Select job</option>
                {jobs.map((job) => (
                  <option key={job._id} value={job._id}>{job.status} - {job.description || job._id}</option>
                ))}
              </select>
            </label>
            <label>
              <span>Version</span>
              <input
                value={versionForm.versionName}
                onChange={(event) => setVersionForm((current) => ({ ...current, versionName: event.target.value }))}
                required
              />
            </label>
            <label>
              <span>Accuracy</span>
              <input
                type="number"
                min="0"
                max="1"
                step="0.01"
                value={versionForm.accuracy}
                onChange={(event) => setVersionForm((current) => ({ ...current, accuracy: event.target.value }))}
              />
            </label>
            <label>
              <span>Loss</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={versionForm.loss}
                onChange={(event) => setVersionForm((current) => ({ ...current, loss: event.target.value }))}
              />
            </label>
            <label>
              <span>Status</span>
              <select
                value={versionForm.status}
                onChange={(event) => setVersionForm((current) => ({ ...current, status: event.target.value }))}
              >
                <option value="DRAFT">Draft</option>
                <option value="ACTIVE">Active</option>
                <option value="ARCHIVED">Archived</option>
                <option value="FAILED">Failed</option>
              </select>
            </label>
            <label>
              <span>Notes</span>
              <input
                value={versionForm.notes}
                onChange={(event) => setVersionForm((current) => ({ ...current, notes: event.target.value }))}
              />
            </label>
            <div className="form-actions">
              <button className="primary-button" type="submit">Create version</button>
            </div>
          </form>
        </article>
      </section>

      {message ? <p className="message info">{message}</p> : null}

      <section className="table-card">
        <div className="section-heading">
          <h2>Training jobs</h2>
        </div>
        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th>Status</th>
              <th>Hospitals</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job._id}>
                <td>{job.description || "Training job"}</td>
                <td><span className="status active">{job.status}</span></td>
                <td>{job.hospitalsIncluded?.length || 0}</td>
                <td className="table-actions">
                  <button type="button" onClick={() => updateJobStatus(job._id, "RUNNING")}>Run</button>
                  <button type="button" onClick={() => updateJobStatus(job._id, "COMPLETED")}>Complete</button>
                  <button type="button" onClick={() => updateJobStatus(job._id, "FAILED")}>Fail</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="table-card">
        <div className="section-heading">
          <h2>Model versions</h2>
        </div>
        <table>
          <thead>
            <tr>
              <th>Version</th>
              <th>Status</th>
              <th>Accuracy</th>
              <th>Loss</th>
            </tr>
          </thead>
          <tbody>
            {versions.map((version) => (
              <tr key={version._id}>
                <td>
                  <strong>{version.versionName}</strong>
                  <small>{version.notes}</small>
                </td>
                <td><span className="status active">{version.status}</span></td>
                <td>{version.accuracy ?? "N/A"}</td>
                <td>{version.loss ?? "N/A"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
};

export default AdminModelTraining;
