import { useEffect, useState } from "react";
import api from "../api/api";
import { useNavigate } from "react-router-dom";

const clientVide = { nom: "", matriculeFiscale: "", telephone: "" , adresse: ""};

export default function AdminClients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(clientVide);
  const [error, setError] = useState("");
  // Popup de modification : null quand il est fermé, sinon les valeurs du formulaire
  const [edition, setEdition] = useState(null);
  const [erreurEdition, setErreurEdition] = useState("");
  const [enregistrement, setEnregistrement] = useState(false);
  const navigate = useNavigate();

  const fetchClients = async () => {
    try {
      const { data } = await api.get("/users/clients");
      setClients(data);
    } catch (err) {
      setError(err.response?.data?.message || "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/users/clients", form);
      setForm(clientVide);
      await fetchClients();
    } catch (err) {
      setError(err.response?.data?.message || "Une erreur est survenue");
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Supprimer le client ${c.nom} ?`)) return;
    try {
      await api.delete(`/users/clients/${c._id}`);
      await fetchClients();
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la suppression");
    }
  };
  const ouvrirEdition = (c) => {
  setErreurEdition("");
  setEdition({
    _id: c._id,
    nom: c.nom,
    matriculeFiscale: c.matriculeFiscale,
    telephone: c.telephone,
    adresse: c.adresse || "",
  });
};

const fermerEdition = () => {
  setEdition(null);
  setErreurEdition("");
};

const modifierChamp = (nom, valeur) =>
  setEdition((prev) => ({ ...prev, [nom]: valeur }));

const handleModifier = async (e) => {
  e.preventDefault();
  setErreurEdition("");
  setEnregistrement(true);
  try {
    await api.put(`/users/clients/${edition._id}`, {
      nom: edition.nom.trim(),
      matriculeFiscale: edition.matriculeFiscale.trim(),
      telephone: edition.telephone.trim(),
      adresse: edition.adresse.trim(),
    });
    await fetchClients();
    fermerEdition();
  } catch (err) {
    setErreurEdition(err.response?.data?.message || "Une erreur est survenue");
  } finally {
    setEnregistrement(false);
  }
};

  useEffect(() => {
    fetchClients();
  }, []);

    const champ =
    "w-full rounded-lg border-2 border-slate-500 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-300";

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-6">
          <button
            onClick={() => navigate("/admin")}
            className="mb-3 flex items-center gap-1 text-sm font-medium text-slate-600 transition hover:text-indigo-600"
          >
            <span className="text-lg">←</span> Retour aux utilisateurs
          </button>
          <h1 className="text-2xl font-bold text-slate-900">Clients</h1>
          <p className="text-sm text-slate-500">
            Gérez les clients proposés lors de la création des devis et factures
          </p>
        </div>

<form onSubmit={handleAdd} className="mb-6 grid max-w-5xl gap-2 sm:grid-cols-5">
          <input
            type="text"
            value={form.nom}
            onChange={(e) => setForm({ ...form, nom: e.target.value })}
            placeholder="Nom du client"
            required
            className={champ}
          />
          <input
            type="text"
            value={form.matriculeFiscale}
            onChange={(e) => setForm({ ...form, matriculeFiscale: e.target.value })}
            placeholder="Matricule fiscale"
            required
            className={champ}
          />
          <input
            type="text"
            value={form.telephone}
            onChange={(e) => setForm({ ...form, telephone: e.target.value })}
            placeholder="Téléphone"
            required
            className={champ}
          />
          <input
  type="text"
  value={form.adresse}
  onChange={(e) => setForm({ ...form, adresse: e.target.value })}
  placeholder="Adresse"
  className={champ}
/>
          <button
            type="submit"
            className="whitespace-nowrap rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            + Ajouter
          </button>
        </form>

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="overflow-hidden rounded-2xl bg-white shadow">
          {loading ? (
            <p className="p-6 text-sm text-slate-500">Chargement...</p>
          ) : clients.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">Aucun client pour le moment.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="px-6 py-3 font-semibold">Nom</th>
                  <th className="px-6 py-3 font-semibold">Matricule fiscale</th>
                  <th className="px-6 py-3 font-semibold">Téléphone</th>
                  <th className="px-6 py-3 font-semibold">Adresse</th>
                  <th className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((c) => (
                  <tr key={c._id} className="border-t border-slate-100">
                    <td className="px-6 py-4 text-slate-900">{c.nom}</td>
                    <td className="px-6 py-4 text-slate-700">{c.matriculeFiscale}</td>
                    <td className="px-6 py-4 text-slate-700">{c.telephone}</td>
                    <td className="px-6 py-4 text-slate-700">{c.adresse || "—"}</td>
                    <td className="px-6 py-4 text-right">
  <div className="flex justify-end gap-2">
    <button
      onClick={() => ouvrirEdition(c)}
      className="rounded-lg border border-indigo-200 px-3 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
    >
      Modifier
    </button>
    <button
      onClick={() => handleDelete(c)}
      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
    >
      Supprimer
    </button>
  </div>
</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
         {/* Popup de modification */}
      {edition && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={fermerEdition}
        >
          <form
            onSubmit={handleModifier}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg space-y-4 rounded-2xl border-2 border-slate-600 bg-slate-100 p-6 shadow-lg"
          >
            <h2 className="text-lg font-bold text-slate-900">Modifier le client</h2>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Nom</label>
              <input
                type="text"
                value={edition.nom}
                onChange={(e) => modifierChamp("nom", e.target.value)}
                required
                className={champ}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Matricule fiscale
                </label>
                <input
                  type="text"
                  value={edition.matriculeFiscale}
                  onChange={(e) => modifierChamp("matriculeFiscale", e.target.value)}
                  required
                  className={champ}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Téléphone
                </label>
                <input
                  type="text"
                  value={edition.telephone}
                  onChange={(e) => modifierChamp("telephone", e.target.value)}
                  required
                  className={champ}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Adresse</label>
              <input
                type="text"
                value={edition.adresse}
                onChange={(e) => modifierChamp("adresse", e.target.value)}
                className={champ}
              />
            </div>

            {erreurEdition && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                {erreurEdition}
              </p>
            )}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={enregistrement}
                className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {enregistrement ? "Enregistrement..." : "Enregistrer"}
              </button>
              <button
                type="button"
                onClick={fermerEdition}
                className="rounded-lg border-2 border-slate-500 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}
      </div>
    </div>
  );
}