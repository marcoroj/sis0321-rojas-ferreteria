import { Routes } from '@angular/router';
import { AlertasPage } from './pages/alertas/alertas-page';
import { ComprasPage } from './pages/compras/compras-page';
import { ProductosPage } from './pages/productos/productos-page';
import { VentasPage } from './pages/ventas/ventas-page';

export const routes: Routes = [
  { path: '', redirectTo: 'alertas', pathMatch: 'full' },
  { path: 'alertas', component: AlertasPage, title: 'Alertas y rotación — Ferretería' },
  { path: 'productos', component: ProductosPage, title: 'Productos — Ferretería' },
  { path: 'compras', component: ComprasPage, title: 'Compras — Ferretería' },
  { path: 'ventas', component: VentasPage, title: 'Ventas — Ferretería' },
  { path: '**', redirectTo: 'alertas' },
];
