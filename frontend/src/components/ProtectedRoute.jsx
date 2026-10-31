import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "./Navbar";
export default function ProtectedRoute({ children, role }) {
  const { user } = useAuth();

  // Not logged in: back to the login page
  if (!user) return <Navigate to="/login" />;

  // Logged in but wrong role: send to their own page
  if (role && user.role !== role) {
    return <Navigate to={user.role === "admin" ? "/admin" : "/invoices"} />;
  }

  return (
    <>
      <Navbar />
      {children}
    </>
  );;
}