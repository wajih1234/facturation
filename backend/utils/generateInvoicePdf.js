const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

const LOGO_PATH = path.join(__dirname, "../assets/logo.png");
const CACHET_PATH = path.join(__dirname, "../assets/cachet.png");

const money = (n) => `${Number(n || 0).toFixed(3)} DT`;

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
  doc.font("Helvetica").fontSize(10).text(user.email, 50, 156);

  // Table header
  const tableTop = 200;
  doc.rect(50, tableTop, 495, 25).fill("#EEEEEE");
  doc.fillColor("#000000").font("Helvetica-Bold").fontSize(10);
  doc.text("Désignation", 60, tableTop + 8, { width: 170 });
  doc.text("Qté", 235, tableTop + 8, { width: 35, align: "right" });
  doc.text("PU HT", 275, tableTop + 8, { width: 75, align: "right" });
  doc.text("Remise", 355, tableTop + 8, { width: 40, align: "right" });
  doc.text("TVA", 400, tableTop + 8, { width: 40, align: "right" });
  doc.text("Total HT", 445, tableTop + 8, { width: 95, align: "right" });

  // One row per line
  let y = tableTop + 35;
  invoice.lignes.forEach((l) => {
    doc.font("Helvetica").fontSize(10).fillColor("#000000");
    const hauteur = Math.max(doc.heightOfString(l.designation, { width: 170 }), 12);

    if (y + hauteur > 440) {
      doc.addPage();
      y = 60;
    }

    doc.text(l.designation, 60, y, { width: 170 });
    doc.text(String(l.quantite), 235, y, { width: 35, align: "right" });
    doc.text(money(l.prixUnitaireHT), 275, y, { width: 75, align: "right" });
    doc.text(`${l.remise}%`, 355, y, { width: 40, align: "right" });
    doc.text(`${l.tauxTVA}%`, 400, y, { width: 40, align: "right" });
    doc.text(money(l.totalHT), 445, y, { width: 95, align: "right" });

    y += hauteur + 8;
    doc.moveTo(50, y - 4).lineTo(545, y - 4).stroke("#CCCCCC");
  });

  // Totals (below the last row)
  let totalsY = y + 20;
  if (totalsY > 460) {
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

  // PAYÉ mark (factures only)
  if (estFacture) {
    doc.save();
    doc.rotate(-15, { origin: [125, totalsY + 40] });
    doc.lineWidth(3).rect(60, totalsY + 15, 130, 50).stroke("#1A7F37");
    doc
      .font("Helvetica-Bold")
      .fontSize(30)
      .fillColor("#1A7F37")
      .text("PAYÉ", 60, totalsY + 26, { width: 130, align: "center" });
    doc.restore();
    doc.fillColor("#000000");
  }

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