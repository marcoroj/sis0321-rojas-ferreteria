import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { diasEntreIso } from './models/ferreteria.models';
import { InventarioStateService } from './services/inventario-state.service';

describe('App', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('crea la aplicación y muestra el encabezado principal', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    httpMock.expectOne('/api/productos').flush([]);
    httpMock.expectOne('/api/compras').flush([]);
    httpMock.expectOne('/api/ventas').flush([]);
    httpMock.expectOne((req) => req.url === '/api/alertas').flush({
      productosEnAlerta: 0,
      brechaTotal: 0,
      alertas: [],
    });

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Productos sin rotación');
    expect(compiled.textContent).toContain('¿Qué productos debo liquidar o dejar de comprar HOY?');
  });

  it('evalúa correctamente el dataset dorado (P1 alerta, P2 igualdad, P3 NULL)', () => {
    const state = TestBed.inject(InventarioStateService);

    state.cargarTodo('2026-12-22');

    const p1 = { id: 1, nombre: 'P1', diasMaxSinVenta: 60 };
    const p2 = { id: 2, nombre: 'P2', diasMaxSinVenta: 60 };
    const p3 = { id: 3, nombre: 'P3', diasMaxSinVenta: null };

    httpMock.expectOne('/api/productos').flush([p1, p2, p3]);
    httpMock.expectOne('/api/compras').flush([
      { id: 1, producto: p1, cantidad: 10, fecha: '2026-06-01' },
      { id: 2, producto: p2, cantidad: 5, fecha: '2026-06-01' },
      { id: 3, producto: p3, cantidad: 8, fecha: '2026-06-01' },
    ]);
    httpMock.expectOne('/api/ventas').flush([
      // P1: 95 días sin venta respecto a 2026-12-22 -> 2026-09-18
      { id: 1, producto: p1, cantidad: 2, fecha: '2026-09-18' },
      // P2: 60 días sin venta respecto a 2026-12-22 -> 2026-10-23
      { id: 2, producto: p2, cantidad: 1, fecha: '2026-10-23' },
      // P3: 150 días sin venta respecto a 2026-12-22 -> 2026-07-25
      { id: 3, producto: p3, cantidad: 3, fecha: '2026-07-25' },
    ]);
    httpMock.expectOne('/api/alertas?fechaCorte=2026-12-22').flush({
      productosEnAlerta: 1,
      brechaTotal: 35,
      alertas: [{ productoId: 1, nombre: 'P1', diasSinVenta: 95, brecha: 35 }],
    });

    const evaluados = state.productosEvaluados();
    const rP1 = evaluados.find((p) => p.id === 1)!;
    const rP2 = evaluados.find((p) => p.id === 2)!;
    const rP3 = evaluados.find((p) => p.id === 3)!;

    expect(diasEntreIso('2026-09-18', '2026-12-22')).toBe(95);
    expect(rP1.estado).toBe('ALERTA');
    expect(rP1.brecha).toBe(35);
    expect(rP1.stock).toBe(8);

    expect(rP2.estado).toBe('IGUALDAD');
    expect(rP2.enAlerta).toBe(false);
    expect(rP2.brecha).toBeNull();
    expect(rP2.stock).toBe(4);

    expect(rP3.estado).toBe('SIN_UMBRAL');
    expect(rP3.enAlerta).toBe(false);
    expect(rP3.brecha).toBeNull();
    expect(rP3.stock).toBe(5);
  });
});
