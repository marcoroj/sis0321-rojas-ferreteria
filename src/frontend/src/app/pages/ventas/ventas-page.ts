import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Venta, hoyIso } from '../../models/ferreteria.models';
import { InventarioStateService } from '../../services/inventario-state.service';

@Component({
  selector: 'app-ventas-page',
  imports: [FormsModule, RouterLink],
  templateUrl: './ventas-page.html',
  styleUrl: './ventas-page.css',
})
export class VentasPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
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

  protected readonly superaStock = computed(() => {
    const sel = this.productoSeleccionado();
    const cant = Number(this.cantidad());
    if (!sel || !Number.isFinite(cant) || cant <= 0) return false;
    return cant > sel.stock;
  });

  protected readonly stockRestante = computed(() => {
    const sel = this.productoSeleccionado();
    const cant = Number(this.cantidad());
    if (!sel || !Number.isFinite(cant) || cant <= 0) return null;
    return sel.stock - Math.trunc(cant);
  });

  protected readonly ventasFiltradas = computed<Venta[]>(() => {
    const q = this.busqueda().trim().toLowerCase();
    return [...this.state.ventas()]
      .filter((v) => {
        if (!q) return true;
        return (
          v.producto.nombre.toLowerCase().includes(q) ||
          String(v.id).includes(q) ||
          v.fecha.includes(q)
        );
      })
      .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id);
  });

  protected readonly totalUnidadesVendidas = computed(() =>
    this.ventasFiltradas().reduce((acc, v) => acc + v.cantidad, 0)
  );

  ngOnInit(): void {
    const qp = this.route.snapshot.queryParamMap.get('productoId');
    if (qp) {
      this.productoId.set(qp);
    }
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
      this.errorForm.set('Selecciona la fecha de venta.');
      return;
    }

    // Enviamos al backend incluso si supera el stock para evidenciar la regla de rechazo (HTTP 409)
    this.guardando.set(true);
    this.state.registrarVenta({ productoId: prodId, cantidad: cant, fecha }).subscribe({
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
