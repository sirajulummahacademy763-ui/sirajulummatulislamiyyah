// Currencies a student can choose, and a guess from the country they picked.
export const CURRENCIES = [
  ["NGN","Nigerian Naira"],["GHS","Ghanaian Cedi"],["XOF","West African CFA franc (Niger, Benin, Togo, Senegal, Mali, Burkina Faso, Ivory Coast)"],["XAF","Central African CFA franc (Cameroon, Chad, Gabon, Congo)"],
  ["USD","US Dollar"],["GBP","British Pound"],["EUR","Euro"],["CAD","Canadian Dollar"],["AUD","Australian Dollar"],
  ["SAR","Saudi Riyal"],["AED","UAE Dirham"],["QAR","Qatari Riyal"],["KWD","Kuwaiti Dinar"],["BHD","Bahraini Dinar"],["OMR","Omani Rial"],["JOD","Jordanian Dinar"],["LBP","Lebanese Pound"],["IQD","Iraqi Dinar"],
  ["EGP","Egyptian Pound"],["MAD","Moroccan Dirham"],["DZD","Algerian Dinar"],["TND","Tunisian Dinar"],["LYD","Libyan Dinar"],["SDG","Sudanese Pound"],["MRU","Mauritanian Ouguiya"],
  ["ZAR","South African Rand"],["KES","Kenyan Shilling"],["UGX","Ugandan Shilling"],["TZS","Tanzanian Shilling"],["RWF","Rwandan Franc"],["ETB","Ethiopian Birr"],["SOS","Somali Shilling"],["ZMW","Zambian Kwacha"],["MWK","Malawian Kwacha"],["MZN","Mozambican Metical"],["GMD","Gambian Dalasi"],["SLE","Sierra Leonean Leone"],["LRD","Liberian Dollar"],["GNF","Guinean Franc"],["AOA","Angolan Kwanza"],["BWP","Botswana Pula"],
  ["TRY","Turkish Lira"],["PKR","Pakistani Rupee"],["INR","Indian Rupee"],["BDT","Bangladeshi Taka"],["LKR","Sri Lankan Rupee"],["NPR","Nepalese Rupee"],["AFN","Afghan Afghani"],["IRR","Iranian Rial"],
  ["MYR","Malaysian Ringgit"],["IDR","Indonesian Rupiah"],["SGD","Singapore Dollar"],["THB","Thai Baht"],["PHP","Philippine Peso"],["CNY","Chinese Yuan"],["JPY","Japanese Yen"],["KRW","South Korean Won"],["NZD","New Zealand Dollar"],
  ["CHF","Swiss Franc"],["SEK","Swedish Krona"],["NOK","Norwegian Krone"],["DKK","Danish Krone"],["RUB","Russian Ruble"],["BRL","Brazilian Real"],["MXN","Mexican Peso"],["ARS","Argentine Peso"]
];
const MAP = {
  nigeria:"NGN", ghana:"GHS", "united kingdom":"GBP", england:"GBP", "united states":"USD", usa:"USD", canada:"CAD", australia:"AUD",
  niger:"XOF", benin:"XOF", togo:"XOF", senegal:"XOF", mali:"XOF", "burkina faso":"XOF", "ivory coast":"XOF", "cote d":"XOF", "côte d":"XOF", "guinea-bissau":"XOF",
  cameroon:"XAF", chad:"XAF", gabon:"XAF", congo:"XAF", "central african":"XAF", "equatorial guinea":"XAF",
  "saudi":"SAR", "united arab":"AED", emirates:"AED", qatar:"QAR", kuwait:"KWD", bahrain:"BHD", oman:"OMR", jordan:"JOD", lebanon:"LBP", iraq:"IQD",
  egypt:"EGP", morocco:"MAD", algeria:"DZD", tunisia:"TND", libya:"LYD", sudan:"SDG", mauritania:"MRU",
  "south africa":"ZAR", kenya:"KES", uganda:"UGX", tanzania:"TZS", rwanda:"RWF", ethiopia:"ETB", somalia:"SOS", zambia:"ZMW", malawi:"MWK", mozambique:"MZN", gambia:"GMD", "sierra leone":"SLE", liberia:"LRD", guinea:"GNF", angola:"AOA", botswana:"BWP",
  turkey:"TRY", türkiye:"TRY", pakistan:"PKR", india:"INR", bangladesh:"BDT", "sri lanka":"LKR", nepal:"NPR", afghanistan:"AFN", iran:"IRR",
  malaysia:"MYR", indonesia:"IDR", singapore:"SGD", thailand:"THB", philippines:"PHP", china:"CNY", japan:"JPY", korea:"KRW", "new zealand":"NZD",
  switzerland:"CHF", sweden:"SEK", norway:"NOK", denmark:"DKK", russia:"RUB", brazil:"BRL", mexico:"MXN", argentina:"ARS",
  germany:"EUR", france:"EUR", italy:"EUR", spain:"EUR", netherlands:"EUR", belgium:"EUR", ireland:"EUR", portugal:"EUR", austria:"EUR", finland:"EUR", greece:"EUR"
};
export function guessCurrency(country) {
  const c = String(country || "").toLowerCase(); if (!c) return "";
  if (MAP[c]) return MAP[c];
  for (const k of Object.keys(MAP)) if (c.includes(k)) return MAP[k];
  return "";
}
export const label = c => c[0] + " - " + c[1];
// Value saved on the student: "NGN - Nigerian Naira", or the text the student typed for "Other".
export function optionsHtml() { return '<option value="">Select your currency</option>' + CURRENCIES.map(c => '<option value="' + c[0] + '">' + label(c) + '</option>').join("") + '<option value="other">Other (write it)</option>'; }
export function valueFrom(selVal, otherText) {
  if (selVal === "other") return String(otherText || "").trim();
  const c = CURRENCIES.find(x => x[0] === selVal); return c ? label(c) : "";
}
