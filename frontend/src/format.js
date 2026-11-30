// Formato paraguayo: Gs. sin decimales con punto de miles; USD con 2 decimales.
export function monto(valor, moneda) {
  const n = Number(valor || 0);
  const dec = moneda === "USD" ? 2 : 0;
  const txt = n.toLocaleString("es-PY", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  return moneda === "USD" ? `US$ ${txt}` : `Gs. ${txt}`;
}

export function fecha(iso) {
  if (!iso) return "";
  const [a, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${a}`;
}

export function hoyISO() {
  const d = new Date();
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
}

// Compara montos como decimales exactos (texto con 2 decimales) para evitar errores de float.
export function centavos(valor) {
  const [ent, dec = ""] = String(valor ?? "0").replace(/\s/g, "").split(".");
  return BigInt(ent || "0") * 100n + BigInt((dec + "00").slice(0, 2));
}

export const ESTADOS = {
  pendiente: { texto: "Pendiente", tono: "neutro" },
  pagada_parcial: { texto: "Pagada parcialmente", tono: "aviso" },
  pagada: { texto: "Pagada", tono: "ok" },
  vencida: { texto: "Vencida", tono: "alerta" },
  vencida_pago_parcial: { texto: "Vencida y en proceso de pago parcial", tono: "alerta" },
  anulada: { texto: "Anulada", tono: "neutro" },
};

// Normaliza números escritos como en Paraguay a formato con punto decimal ("1234.56"):
//   - con coma: la coma es el decimal y los puntos son miles   → "12,60" → "12.60", "1.234,5" → "1234.5"
//   - sólo puntos: varios puntos, o uno seguido de exactamente 3 dígitos, son miles → "7.650" → "7650"
//     (de lo contrario el punto es decimal: "12.60" → "12.60")
export function normalizarDecimal(texto) {
  const t = String(texto ?? "").replace(/\s|Gs\.?|US\$|%/gi, "");
  if (t.includes(",")) return t.replace(/\./g, "").replace(",", ".");
  const partes = t.split(".");
  if (partes.length > 2 || (partes.length === 2 && partes[1].length === 3)) return t.replace(/\./g, "");
  return t;
}

// Montos: guaraníes sin decimales ("4.000.000" → "4000000"); dólares con la regla de normalizarDecimal.
export function normalizarMonto(texto, moneda) {
  if (moneda === "PYG") return String(texto ?? "").replace(/\s|Gs\.?/gi, "").replace(/[.,]/g, "");
  return normalizarDecimal(texto);
}
