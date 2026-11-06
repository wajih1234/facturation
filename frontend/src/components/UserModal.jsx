import { useState } from "react";

export default function UserModal({ user, onClose, onSubmit }) {
  const isEdit = Boolean(user);
  const [email, setEmail] = useState(user?.email || "");
  const [password, setPassword] = useState("");
  const [typesUtilisateur, setTypesUtilisateur] = useState(user?.typesUtilisateur || ["A"]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const TYPES = [
  { valeur: "A", libelle: "Factures et devis" },
  { valeur: "B", libelle: "Articles" },
  { valeur: "C", libelle: "Transferts" },
  { valeur: "D", libelle: "Prêts" },
  { valeur: "E", libelle: "Entrées" },
];
const basculerType = (valeur) =>
    setTypesUtilisateur((prev) =>
      prev.includes(valeur) ? prev.filter((t) => t !== valeur) : [...prev, valeur]
    );
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
     if (typesUtilisateur.length === 0) {
        setError("Choisis au moins un type d'utilisateur");
        setLoading(false);
        return;
      }
      const body = { email, typesUtilisateur };
      if (password) body.password = password;
      await onSubmit(body);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="mb-5 text-lg font-bold text-slate-900">
          {isEdit ? "Modifier l'utilisateur" : "Ajouter un utilisateur"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Mot de passe
            </label>
            <input
              type="text"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required={!isEdit}
              minLength={6}
              placeholder={isEdit ? "Laisser vide pour ne pas changer" : "6 caractères minimum"}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            />
          </div>
            <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Types d'utilisateur
            </label>
            <div className="space-y-2">
              {TYPES.map((t) => (
                <label key={t.valeur} className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={typesUtilisateur.includes(t.valeur)}
                    onChange={() => basculerType(t.valeur)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                  />
                  {t.libelle}
                </label>
              ))}
            </div>
          </div>
          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {loading ? "Enregistrement..." : "Enregistrer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}