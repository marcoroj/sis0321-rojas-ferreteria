export interface Producto {
  id: number;
  nombre: string;
  diasMaxSinVenta: number | null;
}

export interface ProductoPayload {
  nombre: string;
  diasMaxSinVenta: number | null;
}

export interface Compra {
  id: number;
  producto: Producto;
  cantidad: number;
  fecha: string;
}

export interface CompraRequest {
  productoId: number;
  cantidad: number;
  fecha: string;
}

export interface Venta {
  id: number;
  producto: Producto;
  cantidad: number;
  fecha: string;
}

export interface VentaRequest {
  productoId: number;
  cantidad: number;
  fecha: string;
}

export interface Alerta {
  productoId: number;
  nombre: string;
  diasSinVenta: number;
  brecha: number;
}

export interface ResumenAlertas {
  productosEnAlerta: number;
  brechaTotal: number;
  alertas: Alerta[];
}

export type EstadoRotacion = 'ALERTA' | 'IGUALDAD' | 'NORMAL' | 'SIN_UMBRAL' | 'SIN_VENTAS';

export interface ProductoEvaluado {
  id: number;
  nombre: string;
  diasMaxSinVenta: number | null;
  stock: number;
  totalComprado: number;
  totalVendido: number;
  ultimaVenta: string | null;
  diasSinVenta: number | null;
  brecha: number | null;
  enAlerta: boolean;
  estado: EstadoRotacion;
}

export function hoyIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Diferencia exacta en días calendario (evita desfases por zona horaria/horario de verano),
 * equivalente a ChronoUnit.DAYS.between(desde, hasta) en Spring Boot.
 */
export function diasEntreIso(desde: string, hasta: string): number {
  const [y1, m1, d1] = desde.split('-').map(Number);
  const [y2, m2, d2] = hasta.split('-').map(Number);
  const utc1 = Date.UTC(y1, m1 - 1, d1);
  const utc2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((utc2 - utc1) / 86_400_000);
}
