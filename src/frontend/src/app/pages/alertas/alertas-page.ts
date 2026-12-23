import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  EstadoRotacion,
  ProductoEvaluado,
  hoyIso,
} from '../../models/ferreteria.models';
import { InventarioStateService } from '../../services/inventario-state.service';

type FiltroVista = 'TODOS' | EstadoRotacion;

@Component({
  selector: 'app-alertas-page',
  imports: [FormsModule, RouterLink],
  templateUrl: './alertas-page.html',
  styleUrl: './alertas-page.css',
})
export class AlertasPage {
  protected readonly state = inject(InventarioStateService);

  protected readonly fechaInput = signal(this.state.fechaCorte());
  protected readonly filtro = signal<FiltroVista>('TODOS');
  protected readonly busqueda = signal('');

  protected readonly alertasDetalladas = computed(() => {
    const porId = new Map(this.state.productosEvaluados().map((p) => [p.id, p]));
    return this.state.alertasOrdenadas().map((a) => ({
      ...a,
      detalle: porId.get(a.productoId) ?? null,
    }));
  });

  protected readonly productosFiltrados = computed<ProductoEvaluado[]>(() => {
    const q = this.busqueda().trim().toLowerCase();
    const filtro = this.filtro();
    return this.state.productosEvaluados().filter((p) => {
      if (filtro !== 'TODOS' && p.estado !== filtro) return false;
      if (q && !p.nombre.toLowerCase().includes(q) && !String(p.id).includes(q)) return false;
      return true;
    });
  });

  protected consultar(): void {
    const fecha = this.fechaInput().trim();
    if (!fecha) return;
    this.state.consultarAlertas(fecha);
  }

  protected usarHoy(): void {
    const hoy = hoyIso();
    this.fechaInput.set(hoy);
    this.state.consultarAlertas(hoy);
  }

  protected cambiarFiltro(filtro: FiltroVista): void {
    this.filtro.set(filtro);
  }

  protected porcentajeBarra(p: ProductoEvaluado): number {
    if (p.diasSinVenta === null || p.diasMaxSinVenta === null) return 0;
    if (p.diasMaxSinVenta === 0) return p.diasSinVenta > 0 ? 100 : 0;
    const ratio = (p.diasSinVenta / p.diasMaxSinVenta) * 100;
    return Math.min(100, Math.max(4, Math.round(ratio)));
  }

  protected etiquetaEstado(estado: EstadoRotacion): string {
    switch (estado) {
      case 'ALERTA':
        return 'Alerta';
      case 'IGUALDAD':
        return 'Sin alerta (igualdad)';
      case 'NORMAL':
        return 'Al día';
      case 'SIN_UMBRAL':
        return 'Sin alerta (NULL)';
      case 'SIN_VENTAS':
        return 'Sin ventas';
    }
  }

  protected claseEstado(estado: EstadoRotacion): string {
    switch (estado) {
      case 'ALERTA':
        return 'badge badge-danger';
      case 'IGUALDAD':
        return 'badge badge-warning';
      case 'NORMAL':
        return 'badge badge-success';
      case 'SIN_UMBRAL':
      case 'SIN_VENTAS':
        return 'badge badge-neutral';
    }
  }

  protected accionSugerida(p: ProductoEvaluado): string {
    if (p.estado === 'ALERTA') {
      return p.stock > 0 ? 'Liquidar y no recomprar' : 'No recomprar (sin stock)';
    }
    if (p.estado === 'IGUALDAD') {
      return 'Vigilar (en el límite)';
    }
    if (p.estado === 'NORMAL') {
      return 'Rotación normal';
    }
    if (p.estado === 'SIN_UMBRAL') {
      return 'Sin regla configurada';
    }
    return 'Registrar primera venta';
  }
}
