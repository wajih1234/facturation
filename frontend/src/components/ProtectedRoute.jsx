import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "./Navbar";
import { pageAccueil } from "../utils/pageAccueil";

export default function ProtectedRoute({ children, role, type }) {
  const { user } = useAuth();

  // Pas connecté : retour au login
  if (!user) return <Navigate to="/login" />;

  // Mauvais rôle ou mauvais type : on renvoie vers sa propre page
  if (role && user.role !== role) return <Navigate to={pageAccueil(user)} />;
  if (type && !(user.typesUtilisateur || []).includes(type)) {
    return <Navigate to={pageAccueil(user)} />;
  }

  return (
    <>
      <Navbar />
      {children}
    </>
  );
}