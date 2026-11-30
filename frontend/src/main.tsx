import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./styles.css";
import { AuthProvider } from "./context/AuthContext";
import { JobsProvider } from "./context/JobsContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Offers from "./pages/Offers";

function App() {
  return (
    <Routes>
      {/* Login y registro (misma pantalla, con pestañas) */}
      <Route path="/acceso" element={<Auth />} />
      <Route path="/" element={<Navigate to="/acceso" replace />} />

      {/* Rutas protegidas */}
      <Route path="/inicio" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/perfil" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/ofertas" element={<ProtectedRoute><Offers /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/inicio" replace />} />
    </Routes>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <JobsProvider>
          <App />
        </JobsProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
