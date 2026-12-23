import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Compra,
  CompraRequest,
  Producto,
  ProductoPayload,
  ResumenAlertas,
  Venta,
  VentaRequest,
} from '../models/ferreteria.models';

@Injectable({ providedIn: 'root' })
export class FerreteriaApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api';

  // Alertas de rotación
  consultarAlertas(fechaCorte: string): Observable<ResumenAlertas> {
    const params = new HttpParams().set('fechaCorte', fechaCorte);
    return this.http.get<ResumenAlertas>(`${this.baseUrl}/alertas`, { params });
  }

  // Productos CRUD
  listarProductos(): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${this.baseUrl}/productos`);
  }

  buscarProducto(id: number): Observable<Producto> {
    return this.http.get<Producto>(`${this.baseUrl}/productos/${id}`);
  }

  crearProducto(payload: ProductoPayload): Observable<Producto> {
    return this.http.post<Producto>(`${this.baseUrl}/productos`, payload);
  }

  actualizarProducto(id: number, payload: ProductoPayload): Observable<Producto> {
    return this.http.put<Producto>(`${this.baseUrl}/productos/${id}`, payload);
  }

  eliminarProducto(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/productos/${id}`);
  }

  // Compras
  listarCompras(): Observable<Compra[]> {
    return this.http.get<Compra[]>(`${this.baseUrl}/compras`);
  }

  registrarCompra(payload: CompraRequest): Observable<Compra> {
    return this.http.post<Compra>(`${this.baseUrl}/compras`, payload);
  }

  // Ventas
  listarVentas(): Observable<Venta[]> {
    return this.http.get<Venta[]>(`${this.baseUrl}/ventas`);
  }

  registrarVenta(payload: VentaRequest): Observable<Venta> {
    return this.http.post<Venta>(`${this.baseUrl}/ventas`, payload);
  }
}

export function extraerMensajeError(
  err: unknown,
  respaldo = 'No se pudo completar la operación.',
  porEstado?: Partial<Record<number, string>>
): string {
  if (!(err instanceof HttpErrorResponse)) {
    return respaldo;
  }

  if (err.status === 0) {
    return 'No se pudo conectar con el backend (verifica que Spring Boot esté encendido en el puerto 8080).';
  }

  const body = err.error;
  if (typeof body === 'string' && body.trim()) {
    return body.trim();
  }

  if (body && typeof body === 'object') {
    const record = body as Record<string, unknown>;
    if (typeof record['message'] === 'string' && record['message'].trim()) {
      return record['message'].trim();
    }
    if (typeof record['error'] === 'string' && record['error'].trim()) {
      const msg = record['error'].trim();
      const genericos = new Set([
        'Conflict',
        'Bad Request',
        'Not Found',
        'Internal Server Error',
      ]);
      if (!genericos.has(msg)) {
        return msg;
      }
    }
  }

  const especifico = porEstado?.[err.status];
  if (especifico) {
    return especifico;
  }

  if (err.status === 409) {
    return 'Conflicto: revisa el stock disponible o las referencias existentes.';
  }
  if (err.status === 404) {
    return 'El registro solicitado no existe.';
  }
  if (err.status === 400) {
    return 'Datos inválidos. Verifica los campos ingresados.';
  }

  return respaldo;
}
