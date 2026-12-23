import { Component, OnInit, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { InventarioStateService } from './services/inventario-state.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  protected readonly state = inject(InventarioStateService);

  ngOnInit(): void {
    this.state.cargarTodo();
  }

  protected recargar(): void {
    this.state.limpiarMensajes();
    this.state.cargarTodo();
  }

  protected cerrarAviso(): void {
    this.state.aviso.set('');
  }

  protected cerrarError(): void {
    this.state.error.set('');
  }
}
