const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

const LOGO_PATH = path.join(__dirname, "../assets/logo.png");
const CACHET_PATH = path.join(__dirname, "../assets/cachet.png");

const money = (n) => `${Number(n).toFixed(3)} DT`;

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
  const doc = new PDFDocument({ size: "A4", margin: 50 });
  doc.pipe(res);

  // Header: logo on the left, invoice number and date on the right
  drawImageOrPlaceholder(doc, LOGO_PATH, "LOGO", 50, 40, 120, 60);
  doc.font("Helvetica-Bold").fontSize(22).text("FACTURE", 350, 45, {
    width: 195,
    align: "right",
  });
  doc.font("Helvetica").fontSize(10);
  doc.text(`N° : ${invoice.invoiceNumber}`, 350, 75, { width: 195, align: "right" });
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
  doc.text("Désignation", 60, tableTop + 8, { width: 200 });
  doc.text("Montant HT", 270, tableTop + 8, { width: 85, align: "right" });
  doc.text(`TVA ${invoice.tvaRate}%`, 360, tableTop + 8, { width: 80, align: "right" });
  doc.text("Total TTC", 445, tableTop + 8, { width: 90, align: "right" });

  // Table row
  const rowY = tableTop + 35;
  doc.font("Helvetica").fontSize(10);
  doc.text(invoice.designation, 60, rowY, { width: 200 });
  doc.text(money(invoice.amountHT), 270, rowY, { width: 85, align: "right" });
  doc.text(money(invoice.tvaAmount), 360, rowY, { width: 80, align: "right" });
  doc.text(money(invoice.totalTTC), 445, rowY, { width: 90, align: "right" });
  doc.moveTo(50, rowY + 25).lineTo(545, rowY + 25).stroke("#CCCCCC");

  // PART B (totals, PAYÉ mark, cachet) will be added here
   const totalsY = 290;
  doc.font("Helvetica").fontSize(10).fillColor("#000000");
  doc.text("Total HT :", 350, totalsY, { width: 100, align: "right" });
  doc.text(money(invoice.amountHT), 455, totalsY, { width: 85, align: "right" });
  doc.text(`TVA ${invoice.tvaRate}% :`, 350, totalsY + 18, { width: 100, align: "right" });
  doc.text(money(invoice.tvaAmount), 455, totalsY + 18, { width: 85, align: "right" });

  doc.rect(350, totalsY + 40, 195, 28).fill("#EEEEEE");
  doc.fillColor("#000000").font("Helvetica-Bold").fontSize(12);
  doc.text("Total TTC :", 355, totalsY + 48, { width: 95, align: "right" });
  doc.text(money(invoice.totalTTC), 455, totalsY + 48, { width: 85, align: "right" });

  // PAYÉ mark (only if the invoice is paid)
  if (invoice.isPaid) {
    doc.save();
    doc.rotate(-15, { origin: [125, 330] });
    doc.lineWidth(3).rect(60, 305, 130, 50).stroke("#1A7F37");
    doc
      .font("Helvetica-Bold")
      .fontSize(30)
      .fillColor("#1A7F37")
      .text("PAYÉ", 60, 316, { width: 130, align: "center" });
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