import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductoEvaluado } from '../../models/ferreteria.models';
import { InventarioStateService } from '../../services/inventario-state.service';

type FiltroUmbral = 'TODOS' | 'CON_UMBRAL' | 'SIN_UMBRAL';

@Component({
  selector: 'app-productos-page',
  imports: [FormsModule],
  templateUrl: './productos-page.html',
  styleUrl: './productos-page.css',
})
export class ProductosPage {
  protected readonly state = inject(InventarioStateService);

  protected readonly editandoId = signal<number | null>(null);
  protected readonly nombre = signal('');
  protected readonly sinUmbral = signal(false);
  protected readonly diasMax = signal<string>('60');
  protected readonly guardando = signal(false);
  protected readonly errorForm = signal('');

  protected readonly confirmandoEliminarId = signal<number | null>(null);
  protected readonly eliminandoId = signal<number | null>(null);
  protected readonly errorLista = signal('');

  protected readonly busqueda = signal('');
  protected readonly filtroUmbral = signal<FiltroUmbral>('TODOS');

  protected readonly productosFiltrados = computed<ProductoEvaluado[]>(() => {
    const q = this.busqueda().trim().toLowerCase();
    const filtro = this.filtroUmbral();

    return this.state.productosEvaluados().filter((p) => {
      if (filtro === 'CON_UMBRAL' && p.diasMaxSinVenta === null) return false;
      if (filtro === 'SIN_UMBRAL' && p.diasMaxSinVenta !== null) return false;
      if (q && !p.nombre.toLowerCase().includes(q) && !String(p.id).includes(q)) return false;
      return true;
    });
  });

  protected editar(p: ProductoEvaluado): void {
    this.errorForm.set('');
    this.errorLista.set('');
    this.confirmandoEliminarId.set(null);
    this.editandoId.set(p.id);
    this.nombre.set(p.nombre);
    if (p.diasMaxSinVenta === null) {
      this.sinUmbral.set(true);
      this.diasMax.set('');
    } else {
      this.sinUmbral.set(false);
      this.diasMax.set(String(p.diasMaxSinVenta));
    }
  }

  protected cancelarEdicion(): void {
    this.editandoId.set(null);
    this.nombre.set('');
    this.sinUmbral.set(false);
    this.diasMax.set('60');
    this.errorForm.set('');
  }

  protected onToggleSinUmbral(checked: boolean): void {
    this.sinUmbral.set(checked);
    if (checked) {
      this.diasMax.set('');
    } else if (!this.diasMax()) {
      this.diasMax.set('60');
    }
  }

  protected guardar(): void {
    this.errorForm.set('');
    this.errorLista.set('');

    const nombre = this.nombre().trim();
    if (!nombre) {
      this.errorForm.set('El nombre del producto es obligatorio.');
      return;
    }
    if (nombre.length > 100) {
      this.errorForm.set('El nombre no puede superar los 100 caracteres.');
      return;
    }

    let umbral: number | null = null;
    if (!this.sinUmbral() && this.diasMax().toString().trim() !== '') {
      const parsed = Number(this.diasMax());
      if (!Number.isInteger(parsed) || parsed < 0) {
        this.errorForm.set('El umbral debe ser un número entero mayor o igual a 0.');
        return;
      }
      umbral = parsed;
    }

    const payload = { nombre, diasMaxSinVenta: umbral };
    const id = this.editandoId();
    this.guardando.set(true);

    const request$ =
      id === null
        ? this.state.crearProducto(payload)
        : this.state.actualizarProducto(id, payload);

    request$.subscribe({
      next: () => {
        this.guardando.set(false);
        this.cancelarEdicion();
      },
      error: (msg: string) => {
        this.guardando.set(false);
        this.errorForm.set(msg);
      },
    });
  }

  protected pedirConfirmacionEliminar(id: number): void {
    this.errorLista.set('');
    this.confirmandoEliminarId.set(id);
  }

  protected cancelarEliminar(): void {
    this.confirmandoEliminarId.set(null);
  }

  protected confirmarEliminar(p: ProductoEvaluado): void {
    this.errorLista.set('');
    this.eliminandoId.set(p.id);

    this.state.eliminarProducto(p.id, p.nombre).subscribe({
      next: () => {
        this.eliminandoId.set(null);
        this.confirmandoEliminarId.set(null);
        if (this.editandoId() === p.id) {
          this.cancelarEdicion();
        }
      },
      error: (msg: string) => {
        this.eliminandoId.set(null);
        this.confirmandoEliminarId.set(null);
        this.errorLista.set(
          `${msg} (Si "${p.nombre}" tiene compras o ventas asociadas, no se puede eliminar por integridad referencial.)`
        );
      },
    });
  }

  protected etiquetaEstado(p: ProductoEvaluado): string {
    switch (p.estado) {
      case 'ALERTA':
        return `Alerta (+${p.brecha} d)`;
      case 'IGUALDAD':
        return 'Igualdad';
      case 'NORMAL':
        return 'Al día';
      case 'SIN_UMBRAL':
        return 'Sin umbral';
      case 'SIN_VENTAS':
        return 'Sin ventas';
    }
  }

  protected claseEstado(p: ProductoEvaluado): string {
    switch (p.estado) {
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
}
