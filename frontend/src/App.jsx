import { Routes, Route, Navigate, Link, useLocation } from "react-router-dom";
import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import NouveauDocument from "./components/NouveauDocument";
import NouvelArticle from "./components/NouvelArticle";
import AdminUsers from "./pages/AdminUsers";
import Invoices from "./pages/Invoices";
import Articles from "./pages/Articles";
import Transferts from "./pages/Transferts";
import Prets from "./pages/Prets";
import Entrees from "./pages/Entrees";
import NouveauTransfert from "./components/NouveauTransfert";
import NouveauPret from "./components/NouveauPret";
import NouveauEntree from "./components/NouveauEntree";
import AdminEmplacements from "./pages/AdminEmplacements";
import AdminClients from "./pages/AdminClients";
import Accueil from "./pages/Accueil";

// Barre affichée sur toutes les pages sauf la connexion, l'accueil et l'administration
function BarreAccueil() {
  const { pathname } = useLocation();
  if (
    pathname === "/login" ||
    pathname === "/accueil" ||
    pathname.startsWith("/admin")
  ) {
    return null;
  }

  return (
    <div className="border-b-2 border-slate-300 bg-white px-6 py-3">
      <Link
        to="/accueil"
        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        ← Accueil
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <>
      <BarreAccueil />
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
          path="/admin/emplacements"
          element={
            <ProtectedRoute role="admin">
              <AdminEmplacements />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/clients"
          element={
            <ProtectedRoute role="admin">
              <AdminClients />
            </ProtectedRoute>
          }
        />
        <Route
          path="/invoices"
          element={
            <ProtectedRoute role="user" type="A">
              <Invoices />
            </ProtectedRoute>
          }
        />
        <Route
          path="/invoices/nouveau"
          element={
            <ProtectedRoute role="user" type="A">
              <NouveauDocument />
            </ProtectedRoute>
          }
        />
        <Route
          path="/articles"
          element={
            <ProtectedRoute role="user" type="B">
              <Articles />
            </ProtectedRoute>
          }
        />
        <Route
          path="/articles/nouveau"
          element={
            <ProtectedRoute role="user" type="B">
              <NouvelArticle />
            </ProtectedRoute>
          }
        />
        <Route
          path="/accueil"
          element={
            <ProtectedRoute role="user">
              <Accueil />
            </ProtectedRoute>
          }
        />
        <Route
          path="/bientot"
          element={
            <ProtectedRoute role="user">
              <h2 className="p-6">Bientôt disponible</h2>
            </ProtectedRoute>
          }
        />
        <Route
          path="/transferts"
          element={
            <ProtectedRoute role="user" type="C">
              <Transferts />
            </ProtectedRoute>
          }
        />
        <Route
          path="/transferts/nouveau"
          element={
            <ProtectedRoute role="user" type="C">
              <NouveauTransfert />
            </ProtectedRoute>
          }
        />
        <Route
          path="/prets"
          element={
            <ProtectedRoute role="user" type="D">
              <Prets />
            </ProtectedRoute>
          }
        />
        <Route
          path="/prets/nouveau"
          element={
            <ProtectedRoute role="user" type="D">
              <NouveauPret />
            </ProtectedRoute>
          }
        />
        <Route
          path="/entrees"
          element={
            <ProtectedRoute role="user" type="E">
              <Entrees />
            </ProtectedRoute>
          }
        />
        <Route
          path="/entrees/nouveau"
          element={
            <ProtectedRoute role="user" type="E">
              <NouveauEntree />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </>
  );
}