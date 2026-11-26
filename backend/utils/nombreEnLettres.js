// Convertit un montant en dinars tunisiens en lettres (français)
const UNITES = [
  "zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf",
  "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize",
  "dix-sept", "dix-huit", "dix-neuf",
];
const DIZAINES = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante"];

// 0 à 99
const moinsDeCent = (n) => {
  if (n < 20) return UNITES[n];
  const d = Math.floor(n / 10);
  const u = n % 10;
  if (d <= 6) {
    if (u === 0) return DIZAINES[d];
    if (u === 1) return `${DIZAINES[d]} et un`;
    return `${DIZAINES[d]}-${UNITES[u]}`;
  }
  if (d === 7) return u === 1 ? "soixante et onze" : `soixante-${UNITES[10 + u]}`;
  if (d === 8) return u === 0 ? "quatre-vingts" : `quatre-vingt-${UNITES[u]}`;
  return `quatre-vingt-${UNITES[10 + u]}`; // 90 à 99
};

// 0 à 999 ("final" = rien ne suit, donc "cents" et "quatre-vingts" prennent un s)
const moinsDeMille = (n, final) => {
  const c = Math.floor(n / 100);
  const r = n % 100;
  let texte = "";
  if (c > 0) {
    texte = c === 1 ? "cent" : `${UNITES[c]} cent`;
    if (r === 0 && c > 1 && final) texte += "s";
  }
  if (r > 0) {
    let t = moinsDeCent(r);
    if (r === 80 && !final) t = "quatre-vingt";
    texte += (texte ? " " : "") + t;
  }
  return texte;
};

const entierEnLettres = (n) => {
  if (n === 0) return "zéro";
  const millions = Math.floor(n / 1000000);
  const milliers = Math.floor((n % 1000000) / 1000);
  const reste = n % 1000;
  const parts = [];
  if (millions > 0) {
    const t = millions === 1 ? "un" : moinsDeMille(millions, true);
    parts.push(`${t} million${millions > 1 ? "s" : ""}`);
  }
  if (milliers > 0) {
    parts.push(milliers === 1 ? "mille" : `${moinsDeMille(milliers, false)} mille`);
  }
  if (reste > 0) parts.push(moinsDeMille(reste, true));
  return parts.join(" ");
};

// Ex : 119.5 -> "Cent dix-neuf dinars et cinq cents millimes"
const montantEnLettres = (montant) => {
  const total = Math.round(Number(montant || 0) * 1000);
  const dinars = Math.floor(total / 1000);
  const millimes = total % 1000;

  // "un million de dinars" (le "de" apparaît pour les millions exacts)
  const de = dinars > 0 && dinars % 1000000 === 0 ? "de " : "";
  let texte = `${entierEnLettres(dinars)} ${de}${dinars > 1 ? "dinars" : "dinar"}`;
  if (millimes > 0) {
    texte += ` et ${entierEnLettres(millimes)} ${millimes > 1 ? "millimes" : "millime"}`;
  }
  return texte.charAt(0).toUpperCase() + texte.slice(1);
};

module.exports = montantEnLettres;