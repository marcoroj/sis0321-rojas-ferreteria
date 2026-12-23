import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, forkJoin, map, of, tap, throwError } from 'rxjs';
import {
  Compra,
  CompraRequest,
  EstadoRotacion,
  Producto,
  ProductoEvaluado,
  ProductoPayload,
  ResumenAlertas,
  Venta,
  VentaRequest,
  diasEntreIso,
  hoyIso,
} from '../models/ferreteria.models';
import { FerreteriaApiService, extraerMensajeError } from './ferreteria-api.service';

@Injectable({ providedIn: 'root' })
export class InventarioStateService {
  private readonly api = inject(FerreteriaApiService);

  readonly fechaCorte = signal<string>(hoyIso());
  readonly productos = signal<Producto[]>([]);
  readonly compras = signal<Compra[]>([]);
  readonly ventas = signal<Venta[]>([]);
  readonly resumenAlertas = signal<ResumenAlertas | null>(null);

  readonly cargando = signal<boolean>(false);
  readonly error = signal<string>('');
  readonly aviso = signal<string>('');

  readonly stockPorProducto = computed(() => {
    const comprado = new Map<number, number>();
    const vendido = new Map<number, number>();

    for (const c of this.compras()) {
      const id = c.producto.id;
      comprado.set(id, (comprado.get(id) ?? 0) + c.cantidad);
    }
    for (const v of this.ventas()) {
      const id = v.producto.id;
      vendido.set(id, (vendido.get(id) ?? 0) + v.cantidad);
    }

    const result = new Map<number, { stock: number; totalComprado: number; totalVendido: number }>();
    for (const p of this.productos()) {
      const tc = comprado.get(p.id) ?? 0;
      const tv = vendido.get(p.id) ?? 0;
      result.set(p.id, { stock: tc - tv, totalComprado: tc, totalVendido: tv });
    }
    return result;
  });

  readonly productosEvaluados = computed<ProductoEvaluado[]>(() => {
    const corte = this.fechaCorte();
    const stockMap = this.stockPorProducto();
    const alertasMap = new Map(
      (this.resumenAlertas()?.alertas ?? []).map((a) => [a.productoId, a])
    );

    // Última venta por producto con fecha <= fechaCorte (igual a VentaRepository.ultimaVenta)
    const ultimaVentaMap = new Map<number, string>();
    for (const v of this.ventas()) {
      if (v.fecha > corte) continue;
      const actual = ultimaVentaMap.get(v.producto.id);
      if (!actual || v.fecha > actual) {
        ultimaVentaMap.set(v.producto.id, v.fecha);
      }
    }

    const evaluados = this.productos().map<ProductoEvaluado>((p) => {
      const st = stockMap.get(p.id) ?? { stock: 0, totalComprado: 0, totalVendido: 0 };
      const ultimaVenta = ultimaVentaMap.get(p.id) ?? null;
      const diasSinVenta = ultimaVenta ? diasEntreIso(ultimaVenta, corte) : null;
      const alertaBackend = alertasMap.get(p.id);

      let estado: EstadoRotacion;
      let brecha: number | null = null;
      let enAlerta = false;

      if (p.diasMaxSinVenta === null) {
        estado = 'SIN_UMBRAL';
      } else if (diasSinVenta === null) {
        estado = 'SIN_VENTAS';
      } else if (diasSinVenta > p.diasMaxSinVenta) {
        estado = 'ALERTA';
        enAlerta = true;
        brecha = alertaBackend ? alertaBackend.brecha : diasSinVenta - p.diasMaxSinVenta;
      } else if (diasSinVenta === p.diasMaxSinVenta) {
        estado = 'IGUALDAD';
      } else {
        estado = 'NORMAL';
      }

      return {
        id: p.id,
        nombre: p.nombre,
        diasMaxSinVenta: p.diasMaxSinVenta,
        stock: st.stock,
        totalComprado: st.totalComprado,
        totalVendido: st.totalVendido,
        ultimaVenta,
        diasSinVenta: alertaBackend ? alertaBackend.diasSinVenta : diasSinVenta,
        brecha,
        enAlerta,
        estado,
      };
    });

    // Orden: primero alertas por mayor brecha, luego igualdad, normal, sin umbral, sin ventas
    const prioridad: Record<EstadoRotacion, number> = {
      ALERTA: 0,
      IGUALDAD: 1,
      NORMAL: 2,
      SIN_UMBRAL: 3,
      SIN_VENTAS: 4,
    };

    return evaluados.sort((a, b) => {
      const diffEstado = prioridad[a.estado] - prioridad[b.estado];
      if (diffEstado !== 0) return diffEstado;
      if (a.estado === 'ALERTA' && b.estado === 'ALERTA') {
        const diffBrecha = (b.brecha ?? 0) - (a.brecha ?? 0);
        if (diffBrecha !== 0) return diffBrecha;
      }
      return a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' });
    });
  });

  readonly alertasOrdenadas = computed(() => {
    const lista = this.resumenAlertas()?.alertas ?? [];
    return [...lista].sort((a, b) => b.brecha - a.brecha || a.nombre.localeCompare(b.nombre, 'es'));
  });

  readonly totalStock = computed(() => {
    let total = 0;
    for (const s of this.stockPorProducto().values()) {
      total += s.stock;
    }
    return total;
  });

  readonly conteoPorEstado = computed(() => {
    const counts = {
      total: 0,
      alerta: 0,
      igualdad: 0,
      normal: 0,
      sinUmbral: 0,
      sinVentas: 0,
      conUmbral: 0,
    };
    for (const p of this.productosEvaluados()) {
      counts.total++;
      if (p.diasMaxSinVenta !== null) counts.conUmbral++;
      switch (p.estado) {
        case 'ALERTA':
          counts.alerta++;
          break;
        case 'IGUALDAD':
          counts.igualdad++;
          break;
        case 'NORMAL':
          counts.normal++;
          break;
        case 'SIN_UMBRAL':
          counts.sinUmbral++;
          break;
        case 'SIN_VENTAS':
          counts.sinVentas++;
          break;
      }
    }
    return counts;
  });

  limpiarMensajes(): void {
    this.error.set('');
    this.aviso.set('');
  }

  cargarTodo(fechaCorte?: string): void {
    const corte = fechaCorte ?? this.fechaCorte();
    const cambioFecha = corte !== this.fechaCorte();
    this.fechaCorte.set(corte);
    this.cargando.set(true);
    this.error.set('');

    forkJoin({
      productos: this.api.listarProductos(),
      compras: this.api.listarCompras(),
      ventas: this.api.listarVentas(),
      alertas: this.api.consultarAlertas(corte),
    }).subscribe({
      next: ({ productos, compras, ventas, alertas }) => {
        this.productos.set(productos);
        this.compras.set(compras);
        this.ventas.set(ventas);
        this.resumenAlertas.set(alertas);
        this.cargando.set(false);
      },
      error: (err) => {
        if (cambioFecha) {
          this.resumenAlertas.set(null);
        }
        this.cargando.set(false);
        this.error.set(extraerMensajeError(err, 'No se pudo cargar la información del servidor.'));
      },
    });
  }

  consultarAlertas(fechaCorte: string): void {
    this.cargarTodo(fechaCorte);
  }

  crearProducto(payload: ProductoPayload): Observable<Producto> {
    return this.api.crearProducto(payload).pipe(
      tap((creado) => {
        this.aviso.set(`Producto "${creado.nombre}" creado correctamente.`);
        this.cargarTodo();
      }),
      catchError((err) => throwError(() => extraerMensajeError(err, 'No se pudo crear el producto.')))
    );
  }

  actualizarProducto(id: number, payload: ProductoPayload): Observable<Producto> {
    return this.api.actualizarProducto(id, payload).pipe(
      tap((actualizado) => {
        this.aviso.set(`Producto "${actualizado.nombre}" actualizado correctamente.`);
        this.cargarTodo();
      }),
      catchError((err) => throwError(() => extraerMensajeError(err, 'No se pudo actualizar el producto.')))
    );
  }

  eliminarProducto(id: number, nombre: string): Observable<void> {
    return this.api.eliminarProducto(id).pipe(
      tap(() => {
        this.aviso.set(`Producto "${nombre}" eliminado.`);
        this.cargarTodo();
      }),
      catchError((err) => {
        const msg = extraerMensajeError(
          err,
          'No se pudo eliminar el producto. Es posible que tenga compras o ventas registradas.',
          {
            409: 'No se puede eliminar porque el producto tiene compras o ventas asociadas.',
            500: 'No se pudo eliminar: verifica si el producto tiene compras o ventas registradas.',
          }
        );
        return throwError(() => msg);
      })
    );
  }

  registrarCompra(payload: CompraRequest): Observable<Compra> {
    return this.api.registrarCompra(payload).pipe(
      tap((compra) => {
        this.aviso.set(`Compra registrada: +${compra.cantidad} u. de "${compra.producto.nombre}".`);
        this.cargarTodo();
      }),
      catchError((err) =>
        throwError(() =>
          extraerMensajeError(err, 'No se pudo registrar la compra.', {
            400: 'Datos inválidos: verifica producto, fecha y cantidad mayor a 0.',
            404: 'El producto seleccionado no existe.',
          })
        )
      )
    );
  }

  registrarVenta(payload: VentaRequest): Observable<Venta> {
    return this.api.registrarVenta(payload).pipe(
      tap((venta) => {
        this.aviso.set(`Venta registrada: ${venta.cantidad} u. de "${venta.producto.nombre}".`);
        this.cargarTodo();
      }),
      catchError((err) =>
        throwError(() =>
          extraerMensajeError(err, 'No se pudo registrar la venta.', {
            400: 'Datos inválidos: verifica producto, fecha y cantidad mayor a 0.',
            404: 'El producto seleccionado no existe.',
            409: 'Stock insuficiente: la cantidad supera el stock disponible.',
          })
        )
      )
    );
  }

  /** Útil cuando ya no existe un dato o se quiere resetear un observable sin romper. */
  refrescarSilencioso(): Observable<boolean> {
    const corte = this.fechaCorte();
    return forkJoin({
      productos: this.api.listarProductos(),
      compras: this.api.listarCompras(),
      ventas: this.api.listarVentas(),
      alertas: this.api.consultarAlertas(corte),
    }).pipe(
      tap(({ productos, compras, ventas, alertas }) => {
        this.productos.set(productos);
        this.compras.set(compras);
        this.ventas.set(ventas);
        this.resumenAlertas.set(alertas);
      }),
      map(() => true),
      catchError(() => of(false))
    );
  }
}
