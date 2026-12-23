import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Compra, hoyIso } from '../../models/ferreteria.models';
import { InventarioStateService } from '../../services/inventario-state.service';

@Component({
  selector: 'app-compras-page',
  imports: [FormsModule, RouterLink],
  templateUrl: './compras-page.html',
  styleUrl: './compras-page.css',
})
export class ComprasPage {
  protected readonly state = inject(InventarioStateService);

  protected readonly productoId = signal<string>('');
  protected readonly cantidad = signal<string>('1');
  protected readonly fecha = signal<string>(hoyIso());
  protected readonly guardando = signal(false);
  protected readonly errorForm = signal('');
  protected readonly busqueda = signal('');

  protected readonly productoSeleccionado = computed(() => {
    const id = Number(this.productoId());
    if (!id) return null;
    return this.state.productosEvaluados().find((p) => p.id === id) ?? null;
  });

  protected readonly comprasFiltradas = computed<Compra[]>(() => {
    const q = this.busqueda().trim().toLowerCase();
    return [...this.state.compras()]
      .filter((c) => {
        if (!q) return true;
        return (
          c.producto.nombre.toLowerCase().includes(q) ||
          String(c.id).includes(q) ||
          c.fecha.includes(q)
        );
      })
      .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id);
  });

  protected readonly totalUnidadesCompradas = computed(() =>
    this.comprasFiltradas().reduce((acc, c) => acc + c.cantidad, 0)
  );

  protected stockProyectado(): number | null {
    const prod = this.productoSeleccionado();
    const cant = Number(this.cantidad());
    if (!prod || !Number.isFinite(cant) || cant <= 0) return null;
    return prod.stock + Math.trunc(cant);
  }

  protected registrar(): void {
    this.errorForm.set('');

    const prodId = Number(this.productoId());
    const cant = Number(this.cantidad());
    const fecha = this.fecha().trim();

    if (!prodId) {
      this.errorForm.set('Selecciona un producto.');
      return;
    }
    if (!Number.isInteger(cant) || cant <= 0) {
      this.errorForm.set('La cantidad debe ser un número entero mayor a 0.');
      return;
    }
    if (!fecha) {
      this.errorForm.set('Selecciona la fecha de compra.');
      return;
    }

    this.guardando.set(true);
    this.state.registrarCompra({ productoId: prodId, cantidad: cant, fecha }).subscribe({
      next: () => {
        this.guardando.set(false);
        this.cantidad.set('1');
      },
      error: (msg: string) => {
        this.guardando.set(false);
        this.errorForm.set(msg);
      },
    });
  }
}
