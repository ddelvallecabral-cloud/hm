// Cliente HTTP hacia la API Django (sesión + CSRF).
const BASE = import.meta.env.VITE_API_URL || "";

function cookie(nombre) {
  const m = document.cookie.match(new RegExp("(^|; )" + nombre + "=([^;]*)"));
  return m ? decodeURIComponent(m[2]) : "";
}

export class ErrorApi extends Error {
  constructor(status, datos) {
    super(mensajeDeError(datos) || `Error ${status}`);
    this.status = status;
    this.datos = datos;
  }
}

const ETIQUETAS = {
  tasa_interes_anual: "Tasa de interés", porcentaje_retencion_iva: "Retención de IVA", items: "Ítems",
  cantidad: "Cantidad", precio_unitario: "Precio unitario", descuento: "Descuento", descripcion: "Descripción",
  tipo_cambio: "Tipo de cambio", cdc: "CDC", numero: "Número", timbrado: "Timbrado", plazo_dias: "Plazo",
  orden_compra: "Orden de compra", monto: "Monto", monto_total: "Monto", fecha: "Fecha", fecha_emision: "Fecha de emisión",
  fecha_vencimiento: "Vencimiento", cliente: "Cliente", condicion: "Condición", moneda: "Moneda", ruc: "RUC",
  razon_social: "Razón social", limite_credito: "Límite de crédito", referencia: "Referencia", motivo: "Motivo",
  promesa_fecha: "Fecha prometida", promesa_monto: "Monto prometido", tasa_maxima_anual: "Tasa máxima", total: "Total",
  establecimiento: "Establecimiento", punto_expedicion: "Punto de expedición", password: "Contraseña", rol: "Rol",
};
const SIN_ETIQUETA = new Set(["detail", "detalle", "non_field_errors"]);

// Convierte {"tasa_interes_anual": ["Se requiere un número válido."]} en
// "Tasa de interés: Se requiere un número válido." (incluye errores por ítem).
export function mensajeDeError(datos) {
  if (!datos) return "";
  if (typeof datos === "string") return datos;
  if (Array.isArray(datos)) {
    return datos.map((d, i) => {
      const m = mensajeDeError(d);
      return m && typeof d === "object" && !Array.isArray(d) ? `ítem ${i + 1}: ${m}` : m;
    }).filter(Boolean).join(" ");
  }
  return Object.entries(datos).map(([k, v]) => {
    const m = mensajeDeError(v);
    if (!m) return "";
    if (SIN_ETIQUETA.has(k)) return m;
    const etiqueta = ETIQUETAS[k] || (k.charAt(0).toUpperCase() + k.slice(1)).replace(/_/g, " ");
    return `${etiqueta}: ${m}`;
  }).filter(Boolean).join(" ");
}

export async function api(path, { method = "GET", body, query } = {}) {
  const qs = query ? "?" + new URLSearchParams(Object.entries(query).filter(([, v]) => v !== "" && v != null)) : "";
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (method !== "GET") headers["X-CSRFToken"] = cookie("csrftoken");
  const res = await fetch(`${BASE}/api${path}${qs}`, {
    method, headers, credentials: "include", body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const datos = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new ErrorApi(res.status, datos);
  return datos;
}

export const prepararCsrf = () => api("/core/csrf/");
