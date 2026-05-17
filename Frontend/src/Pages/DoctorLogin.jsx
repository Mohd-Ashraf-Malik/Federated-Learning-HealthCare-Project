import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { clearSession } from "../services/api.js";

const DoctorLogin = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ username: "", password: "" });
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    try {
      const session = await login(form);

      if (session.user.role !== "DOCTOR") {
        clearSession();
        setMessage("Please login with a doctor account.");
        return;
      }

      navigate("/dashboard");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-panel">
        <p className="eyebrow">Federated Healthcare</p>
        <h1>Doctor Login</h1>
        <p className="muted">Search patient details and add clinical records for the demo workflow.</p>

        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            <span>Username or email</span>
            <input
              value={form.username}
              onChange={(event) => updateField("username", event.target.value)}
              placeholder="doctor"
              required
            />
          </label>

          <label>
            <span>Password</span>
            <input
              type="password"
              value={form.password}
              onChange={(event) => updateField("password", event.target.value)}
              placeholder="123456"
              required
            />
          </label>

          {message ? <p className="message error">{message}</p> : null}

          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Login"}
          </button>
        </form>
      </section>
    </main>
  );
};

export default DoctorLogin;
