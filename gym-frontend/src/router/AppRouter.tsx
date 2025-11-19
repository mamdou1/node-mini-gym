import React, { ReactElement } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
//import LoginPage from "../pages/Auth/Login";
import AuthSwitcher from "../pages/Auth/AuthSwitcher";
// import Sidebar from "../components/SIdebar";
import Membre from "../pages/Membres/UserPage";
import AbonnementPage from "../pages/Abonnements/AbonnementPage";
import RevenuPage from "../pages/Revenus/RevenuPage";
import CotisationPage from "../pages/Cotisations/CotisationPage";
import DepensePage from "../pages/Depenses/DepensePage";
import NotificationPage from "../pages/Notifications/NotificationPage";
import Dashboard from "../pages/Dashboard/Dashboard";
import { useAuth } from "../context/AuthContext";

const PrivateRoute: React.FC<{ children: ReactElement }> = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-8">Chargement...</div>;
  return user ? children : <Navigate to="/connexion" replace />;
};

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/connexion" element={<AuthSwitcher />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/membres"
        element={
          <PrivateRoute>
            <Membre />
          </PrivateRoute>
        }
      />
      <Route
        path="/abonnements"
        element={
          <PrivateRoute>
            <AbonnementPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/revenus"
        element={
          <PrivateRoute>
            <RevenuPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/cotisations"
        element={
          <PrivateRoute>
            <CotisationPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/depenses"
        element={
          <PrivateRoute>
            <DepensePage />
          </PrivateRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <PrivateRoute>
            <NotificationPage />
          </PrivateRoute>
        }
      />
      {/* plus tard : routes pour gyms, users, abonnements ... */}
    </Routes>
  );
}
