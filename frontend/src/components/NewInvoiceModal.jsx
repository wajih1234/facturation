import { useState } from "react";

const money = (n) => `${Number(n || 0).toFixed(3)} DT`;
const TVA_RATE = 19;

export default function NewInvoiceModal({ onClose, onSubmit }) {
  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [designation, setDesignation] = useState("Hébergement annuel");
  const [amountHT, setAmountHT] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const tva = (Number(amountHT) * TVA_RATE) / 100;
  const ttc = Number(amountHT) + tva;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await onSubmit({ date, designation, amountHT: Number(amountHT) });
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="mb-5 text-lg font-bold text-slate-900">Nouvelle facture</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Désignation
            </label>
            <input
              type="text"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Montant HT (DT)
            </label>
            <input
              type="number"
              step="0.001"
              min="0.001"
              value={amountHT}
              onChange={(e) => setAmountHT(e.target.value)}
              required
              placeholder="0.000"
              className={inputClass}
            />
          </div>

          <div className="space-y-1 rounded-lg bg-slate-50 p-3 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>TVA {TVA_RATE}%</span>
              <span>{money(tva)}</span>
            </div>
            <div className="flex justify-between font-semibold text-slate-900">
              <span>Total TTC</span>
              <span>{money(ttc)}</span>
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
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
              {loading ? "Création..." : "Créer et télécharger"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}