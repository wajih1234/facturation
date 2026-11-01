import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import NouveauDocument from "./components/NouveauDocument";
import AdminUsers from "./pages/AdminUsers";
import Invoices from "./pages/Invoices";
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
                       <AdminUsers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/invoices"
        element={
          <ProtectedRoute role="user">
             <Invoices />
          </ProtectedRoute>
        }
      />
       <Route
        path="/invoices/nouveau"
        element={
          <ProtectedRoute role="user">
            <NouveauDocument />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}