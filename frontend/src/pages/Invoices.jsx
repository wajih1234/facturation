import { useEffect, useState } from "react";
import api from "../api/api";
import NewInvoiceModal from "../components/NewInvoiceModal";
const money = (n) => `${Number(n).toFixed(3)} DT`;

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showNew, setShowNew] = useState(false);
  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        const { data } = await api.get("/invoices");
        setInvoices(data);
      } catch (err) {
        setError(err.response?.data?.message || "Erreur de chargement");
      } finally {
        setLoading(false);
      }
    };
    fetchInvoices();
  }, []);
  const handleCreate = async (body) => {
    const { data } = await api.post("/invoices", body);
    setInvoices((prev) => [data, ...prev]);
    await handleDownload(data);
  };
  const handleDownload = async (inv) => {
    try {
      const res = await api.get(`/invoices/${inv._id}/pdf`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(
        new Blob([res.data], { type: "application/pdf" })
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = `${inv.invoiceNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError("Erreur lors du téléchargement");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-6 py-8">
                <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Mes factures</h1>
            <p className="text-sm text-slate-500">
              Consultez et téléchargez vos factures
            </p>
          </div>
          <button
            onClick={() => setShowNew(true)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            + Nouvelle facture
          </button>
        </div>

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="overflow-x-auto rounded-2xl bg-white shadow">
          {loading ? (
            <p className="p-6 text-sm text-slate-500">Chargement...</p>
          ) : invoices.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              Aucune facture pour le moment.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="px-6 py-3 font-semibold">N°</th>
                  <th className="px-6 py-3 font-semibold">Date</th>
                  <th className="px-6 py-3 font-semibold">Désignation</th>
                  <th className="px-6 py-3 text-right font-semibold">Montant HT</th>
                  <th className="px-6 py-3 text-right font-semibold">Total TTC</th>
                  <th className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv._id} className="border-t border-slate-100">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {inv.invoiceNumber}
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(inv.date).toLocaleDateString("fr-FR")}
                    </td>
                    <td className="px-6 py-4 text-slate-700">{inv.designation}</td>
                    <td className="px-6 py-4 text-right text-slate-700">
                      {money(inv.amountHT)}
                    </td>
                    <td className="px-6 py-4 text-right font-semibold text-slate-900">
                      {money(inv.totalTTC)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDownload(inv)}
                        className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        Télécharger
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
            {showNew && (
        <NewInvoiceModal
          onClose={() => setShowNew(false)}
          onSubmit={handleCreate}
        />
      )}
    </div>
  );
}