import { useNavigate, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { interfacesAutorisees } from "../utils/pageAccueil";
export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  // Les boutons n'ont de sens que pour un utilisateur qui a plusieurs interfaces
  const liste = user?.role === "admin" ? [] : interfacesAutorisees(user || {});
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <span className="text-lg font-bold text-indigo-600">Facturation</span>
                {liste.length > 1 && (
          <div className="flex gap-2">
            {liste.map((i) => (
              <NavLink
                key={i.type}
                to={i.chemin}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-indigo-600 text-white"
                      : "border border-slate-300 text-slate-700 hover:bg-slate-100"
                  }`
                }
              >
                {i.libelle}
              </NavLink>
            ))}
          </div>
        )}
        <div className="flex items-center gap-4">
          <span className="hidden text-sm text-slate-500 sm:block">
            {user?.email}
          </span>
          <button
            onClick={handleLogout}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Déconnexion
          </button>
        </div>
      </div>
    </nav>
  );
}