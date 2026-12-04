import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { telechargerPdf } from "../api/telechargerPdf";

const montant = (n) => `${Number(n || 0).toFixed(3)} DT`;
const dateFr = (d) => (d ? new Date(d).toLocaleDateString("fr-FR") : "—");

const LIBELLES_GARANTIE = {
  cheque: "Chèque",
  traite: "Traite",
  virement: "Virement",
  especes: "Espèces",
  autre: "Autre",
};

// Une facture non payée dont la date de paiement prévue est dépassée
const estEnRetard = (d) => {
  if (d.type !== "facture" || d.statutPaiement !== "non_paye" || !d.datePaiementPrevue) {
    return false;
  }
  const aujourdhui = new Date();
  aujourdhui.setHours(0, 0, 0, 0);
  return new Date(d.datePaiementPrevue) < aujourdhui;
};

export default function Invoices() {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    const charger = async () => {
      try {
        const { data } = await api.get("/invoices");
        setDocuments(data);
      } catch (err) {
        setErreur(err.response?.data?.message || "Erreur de chargement");
      } finally {
        setChargement(false);
      }
    };
    charger();
  }, []);

  const handleDownload = async (doc) => {
    try {
      await telechargerPdf(doc);
    } catch (err) {
      setErreur("Erreur lors du téléchargement");
    }
  };

  const marquerPayee = async (doc) => {
    if (!window.confirm(`Marquer la facture ${doc.numero} comme payée ?`)) return;
    setErreur("");
    try {
      const { data } = await api.patch(`/invoices/${doc._id}/paye`);
      setDocuments((prev) => prev.map((x) => (x._id === data._id ? data : x)));
    } catch (err) {
      setErreur(err.response?.data?.message || "Une erreur est survenue");
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-slate-50">
      <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col px-6 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Mes documents</h1>
            <p className="text-sm text-slate-500">
              Consultez et téléchargez vos factures et devis
            </p>
          </div>
          <button
            onClick={() => navigate("/invoices/nouveau")}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            + Nouveau document
          </button>
        </div>

        {erreur && (
          <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {erreur}
          </p>
        )}

        <div className="min-h-0 overflow-auto rounded-2xl bg-white shadow">
          {chargement ? (
            <p className="p-6 text-sm text-slate-500">Chargement...</p>
          ) : documents.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              Aucun document pour le moment.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 z-10 bg-slate-100 text-slate-600">
                <tr>
                  <th className="px-6 py-3 font-semibold">N°</th>
                  <th className="px-6 py-3 font-semibold">Type</th>
                  <th className="px-6 py-3 font-semibold">Date</th>
                  <th className="px-6 py-3 text-right font-semibold">Total HT</th>
                  <th className="px-6 py-3 text-right font-semibold">Total TTC</th>
                  <th className="px-6 py-3 font-semibold">Paiement</th>
                  <th className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((d) => {
                  const nonPaye = d.type === "facture" && d.statutPaiement === "non_paye";
                  const retard = estEnRetard(d);

                  return (
                    <tr key={d._id} className="border-t border-slate-100">
                      <td className="px-6 py-4 font-medium text-slate-900">
                        {d.numero}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            d.type === "facture"
                              ? "bg-green-100 text-green-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {d.type === "facture" ? "Facture" : "Devis"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        {new Date(d.date).toLocaleDateString("fr-FR")}
                      </td>
                      <td className="px-6 py-4 text-right text-slate-700">
                        {montant(d.totalHT)}
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-slate-900">
                        {montant(d.totalTTC)}
                      </td>
                      <td className="px-6 py-4">
                        {d.type !== "facture" ? (
                          <span className="text-slate-400">—</span>
                        ) : nonPaye ? (
                          <div className="space-y-1">
                            <span
                              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                retard
                                  ? "bg-red-100 text-red-700"
                                  : "bg-amber-100 text-amber-700"
                              }`}
                            >
                              {retard ? "En retard" : "Non payée"}
                            </span>
                            <p className="text-xs text-slate-500">
                              {LIBELLES_GARANTIE[d.garantie] || "—"} · à payer le{" "}
                              {dateFr(d.datePaiementPrevue)}
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700">
                              Payée
                            </span>
                            {d.datePaiement && (
                              <p className="text-xs text-slate-500">
                                le {dateFr(d.datePaiement)}
                              </p>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          {nonPaye && (
                            <button
                              onClick={() => marquerPayee(d)}
                              className="rounded-lg border border-green-300 px-3 py-1.5 text-xs font-semibold text-green-700 hover:bg-green-50"
                            >
                              Marquer payée
                            </button>
                          )}
                          <button
                            onClick={() => handleDownload(d)}
                            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                          >
                            Télécharger
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}