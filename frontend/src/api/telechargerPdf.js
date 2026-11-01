import api from "./api";

export const telechargerPdf = async (doc) => {
  const res = await api.get(`/invoices/${doc._id}/pdf`, {
    responseType: "blob",
  });
  const url = window.URL.createObjectURL(
    new Blob([res.data], { type: "application/pdf" })
  );
  const lien = window.document.createElement("a");
  lien.href = url;
  lien.download = `${doc.numero}.pdf`;
  window.document.body.appendChild(lien);
  lien.click();
  lien.remove();
  window.URL.revokeObjectURL(url);
};