import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { AdminProvider } from "./context/AdminContext.jsx";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import Navbar from "./components/Navbar.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminDoctors from "./pages/AdminDoctors.jsx";
import AdminHospitals from "./pages/AdminHospitals.jsx";
import AdminLogin from "./pages/AdminLogin.jsx";
import AdminModelTraining from "./pages/AdminModelTraining.jsx";
import AdminPatients from "./pages/AdminPatients.jsx";
import "./App.css";

const PublicRoute = () => {
  const { accessToken, user } = useAuth();

  if (accessToken && user?.role === "ADMIN") {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

const AdminRouteGuard = () => {
  const { accessToken, user } = useAuth();

  if (!accessToken) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== "ADMIN") {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="admin-shell">
      <Navbar />
      <Outlet />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <AdminProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<PublicRoute />}>
              <Route path="/login" element={<AdminLogin />} />
            </Route>

            <Route element={<AdminRouteGuard />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<AdminDashboard />} />
              <Route path="/hospitals" element={<AdminHospitals />} />
              <Route path="/doctors" element={<AdminDoctors />} />
              <Route path="/patients" element={<AdminPatients />} />
              <Route path="/model-training" element={<AdminModelTraining />} />
            </Route>

            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </AdminProvider>
    </AuthProvider>
  );
}

export default App;
