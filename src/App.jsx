import { Route, BrowserRouter as Router, Routes, useNavigate } from "react-router-dom";

// Pages
import HomePage from "./features/home/pages/HomePage";
import EventsPage from "./features/events/pages/EventsPage";
import TeamPage from "./features/team/pages/TeamPage";
import RegisterPage from "./features/auth/pages/RegisterPage";
import LoginPage from "./features/auth/pages/LoginPage";
import Dashboard from "./features/auth/pages/Dashboard";

// Shared Components
import Navbar from "./features/shared/components/Navbar";

// ── Inner component so useNavigate works inside <Router> ──
function AppRoutes() {
  const navigate = useNavigate();

  return (
    <>
      <Navbar mounted={true} />
      <Routes>
        <Route path="/"          element={<HomePage />} />
        <Route path="/events"    element={<EventsPage />} />
        <Route path="/team"      element={<TeamPage />} />
        <Route path="/register"  element={<RegisterPage />} />
        <Route path="/login"     element={<LoginPage />} />
        <Route path="/dashboard" element={<Dashboard onLogout={() => navigate("/login")} />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}