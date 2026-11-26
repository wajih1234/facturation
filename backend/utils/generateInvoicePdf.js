const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");
const montantEnLettres = require("./nombreEnLettres");

const LOGO_PATH = path.join(__dirname, "../assets/logo.png");
const CACHET_PATH = path.join(__dirname, "../assets/cachet.png");

const money = (n) => `${Number(n || 0).toFixed(3)} DT`;

// Libellés des unités de mesure (anciens documents sans unité : "pièce")
const LIBELLES_UNITE = {
  piece: "pièce",
  kg: "kg",
  litre: "litre",
  paquet: "paquet",
  boite: "boîte",
  carton: "carton",
  sachet: "sachet",
};
const libelleUnite = (u) => LIBELLES_UNITE[u] || "pièce";

// Draws the image, or a dashed placeholder box if the file doesn't exist yet
const drawImageOrPlaceholder = (doc, imgPath, label, x, y, w, h) => {
  if (fs.existsSync(imgPath)) {
    doc.image(imgPath, x, y, { fit: [w, h] });
  } else {
    doc.save();
    doc.dash(4, { space: 3 }).rect(x, y, w, h).stroke("#999999");
    doc.undash();
    doc
      .fontSize(10)
      .fillColor("#999999")
      .text(label, x, y + h / 2 - 5, { width: w, align: "center" });
    doc.restore();
    doc.fillColor("#000000");
  }
};

const generateInvoicePdf = (invoice, user, res) => {
  const estFacture = invoice.type === "facture";
  const doc = new PDFDocument({ size: "A4", margin: 50 });
  doc.pipe(res);

  // Header: logo on the left, title, number and date on the right
  drawImageOrPlaceholder(doc, LOGO_PATH, "LOGO", 50, 40, 120, 60);
  doc
    .font("Helvetica-Bold")
    .fontSize(22)
    .fillColor("#000000")
    .text(estFacture ? "FACTURE" : "DEVIS", 350, 45, {
      width: 195,
      align: "right",
    });
  doc.font("Helvetica").fontSize(10);
  doc.text(`N° : ${invoice.numero}`, 350, 75, { width: 195, align: "right" });
  doc.text(
    `Date : ${new Date(invoice.date).toLocaleDateString("fr-FR")}`,
    350,
    90,
    { width: 195, align: "right" }
  );

  // Client
  doc.font("Helvetica-Bold").fontSize(11).text("Client", 50, 140);
  doc.font("Helvetica").fontSize(10);

  let clientY = 156;
  const c = invoice.client || {};
  doc.text(c.nom || "-", 50, clientY, { width: 300 });
  clientY += 14;
  if (c.matriculeFiscale) {
    doc.text(`Matricule fiscale : ${c.matriculeFiscale}`, 50, clientY, { width: 300 });
    clientY += 14;
  }
  if (c.telephone) {
    doc.text(`Tél : ${c.telephone}`, 50, clientY, { width: 300 });
  }

  // Table header
  // Colonnes : Désignation 60-200 | Qté + unité 205-275 | PU HT 280-350 | Remise 355-395 | TVA 400-440 | Total HT 445-540
  const tableTop = 200;
  doc.rect(50, tableTop, 495, 25).fill("#EEEEEE");
  doc.fillColor("#000000").font("Helvetica-Bold").fontSize(10);
  doc.text("Désignation", 60, tableTop + 8, { width: 140 });
  doc.text("Qté", 205, tableTop + 8, { width: 70, align: "right" });
  doc.text("PU HT", 280, tableTop + 8, { width: 70, align: "right" });
  doc.text("Remise", 355, tableTop + 8, { width: 40, align: "right" });
  doc.text("TVA", 400, tableTop + 8, { width: 40, align: "right" });
  doc.text("Total HT", 445, tableTop + 8, { width: 95, align: "right" });

  // One row per line
  let y = tableTop + 35;
  invoice.lignes.forEach((l) => {
    doc.font("Helvetica").fontSize(10).fillColor("#000000");
    const hauteur = Math.max(doc.heightOfString(l.designation, { width: 140 }), 12);

    if (y + hauteur > 440) {
      doc.addPage();
      y = 60;
    }

    doc.text(l.designation, 60, y, { width: 140 });
    doc.text(`${l.quantite} ${libelleUnite(l.unite)}`, 205, y, { width: 70, align: "right" });
    doc.text(money(l.prixUnitaireHT), 280, y, { width: 70, align: "right" });
    doc.text(`${l.remise}%`, 355, y, { width: 40, align: "right" });
    doc.text(`${l.tauxTVA}%`, 400, y, { width: 40, align: "right" });
    doc.text(money(l.totalHT), 445, y, { width: 95, align: "right" });

    y += hauteur + 8;
    doc.moveTo(50, y - 4).lineTo(545, y - 4).stroke("#CCCCCC");
  });

  // Totals (below the last row)
  // Seuil à 400 : le bloc des totaux, le timbre et la somme en lettres
  // doivent tenir au-dessus du cachet (placé à 560)
  let totalsY = y + 20;
  if (totalsY > 400) {
    doc.addPage();
    totalsY = 60;
  }
  doc.font("Helvetica").fontSize(10).fillColor("#000000");
  doc.text("Total HT :", 350, totalsY, { width: 100, align: "right" });
  doc.text(money(invoice.totalHT), 455, totalsY, { width: 85, align: "right" });
  doc.text("TVA :", 350, totalsY + 18, { width: 100, align: "right" });
  doc.text(money(invoice.totalTVA), 455, totalsY + 18, { width: 85, align: "right" });

  doc.rect(350, totalsY + 40, 195, 28).fill("#EEEEEE");
  doc.fillColor("#000000").font("Helvetica-Bold").fontSize(12);
  doc.text("Total TTC :", 355, totalsY + 48, { width: 95, align: "right" });
  doc.text(money(invoice.totalTTC), 455, totalsY + 48, { width: 85, align: "right" });

  // Timbre fiscal et net à payer (factures uniquement)
  let montantFinal = Number(invoice.totalTTC || 0);
  let finY = totalsY + 68;
  if (estFacture) {
    const timbre = invoice.timbreFiscal ?? 1; // anciennes factures : 1 DT
    montantFinal = Number(invoice.totalTTC || 0) + Number(timbre);

    doc.font("Helvetica").fontSize(10).fillColor("#000000");
    doc.text("Timbre fiscal :", 350, totalsY + 78, { width: 100, align: "right" });
    doc.text(money(timbre), 455, totalsY + 78, { width: 85, align: "right" });

    doc.rect(350, totalsY + 98, 195, 28).fill("#EEEEEE");
    doc.fillColor("#000000").font("Helvetica-Bold").fontSize(12);
    doc.text("Net à payer :", 355, totalsY + 106, { width: 95, align: "right" });
    doc.text(money(montantFinal), 455, totalsY + 106, { width: 85, align: "right" });
    finY = totalsY + 126;
  }

  // Somme en lettres, sous les totaux
  doc.font("Helvetica-Bold").fontSize(10).fillColor("#000000");
  doc.text(
    estFacture
      ? "Arrêtée la présente facture à la somme de :"
      : "Arrêté le présent devis à la somme de :",
    50,
    finY + 15,
    { width: 495 }
  );
  doc.font("Helvetica").text(montantEnLettres(montantFinal), 50, finY + 30, {
    width: 495,
  });

  // Cachet (stamp) at the bottom right
  doc
    .font("Helvetica")
    .fontSize(10)
    .fillColor("#000000")
    .text("Cachet et signature", 395, 560, { width: 150, align: "center" });
  drawImageOrPlaceholder(doc, CACHET_PATH, "CACHET", 410, 580, 120, 90);

  doc.end();
};

module.exports = generateInvoicePdf;