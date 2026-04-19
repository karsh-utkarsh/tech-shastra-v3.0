import { Route, BrowserRouter as Router, Routes } from "react-router-dom";

// Pages
import HomePage from "./features/home/pages/HomePage";
import EventsPage from "./features/events/pages/EventsPage";
import TeamPage from "./features/team/pages/TeamPage";
import RegisterPage from "./features/auth/pages/RegisterPage";
import LoginPage from "./features/auth/pages/LoginPage";

// Shared Components
import Navbar from "./features/shared/components/Navbar";

function App() {
  return (
    <Router>
      <Navbar mounted={true} />
      <Routes>
        {/* Home Page */}
        <Route path="/" element={<HomePage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/team" element={<TeamPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </Router>
  );
}

export default App;
