import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Medicamento } from '../../services/medicamento';
import { IMedicamento } from '../../interfaces/imedicamento';

const STOCK_MINIMO = 10;

@Component({
  selector: 'app-medicamentos',
  imports: [RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './medicamentos.html',
})
export class Medicamentos implements OnInit {
  private readonly servicio = inject(Medicamento);

  protected readonly lista = signal<IMedicamento[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal<string | null>(null);

  protected readonly exito = signal<string | null>(
    inject(Router).currentNavigation()?.extras.state?.['mensaje'] ?? null,
  );
  protected readonly porEliminar = signal<IMedicamento | null>(null);
  protected readonly eliminando = signal(false);
  protected readonly filtro = signal('');

  protected readonly filtrados = computed(() => {
    const texto = this.filtro().trim().toLowerCase();
    if (!texto) return this.lista();
    return this.lista().filter(
      (m) =>
        m.nombre.toLowerCase().includes(texto) ||
        m.laboratorio.toLowerCase().includes(texto) ||
        m.presentacion.toLowerCase().includes(texto),
    );
  });

  private readonly hoy = new Date().toLocaleDateString('en-US');

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(null);
    this.servicio.todos().subscribe({
      next: (datos) => {
        this.lista.set(datos);
        this.cargando.set(false);
      },
      error: (err) => {
        console.error(err);
        this.error.set(
          'No se pudo cargar la lista de medicamentos. Verifique que el backend esté activo.',
        );
        this.cargando.set(false);
      },
    });
  }

  confirmarEliminar(medicamento: IMedicamento): void {
    this.porEliminar.set(medicamento);
  }

  cancelarEliminar(): void {
    this.porEliminar.set(null);
  }

  eliminar(): void {
    const medicamento = this.porEliminar();
    if (!medicamento?.id) return;

    this.eliminando.set(true);
    this.servicio.eliminar(medicamento.id).subscribe({
      next: () => {
        this.lista.update((lista) => lista.filter((m) => m.id !== medicamento.id));
        this.exito.set(`Se eliminó "${medicamento.nombre}" correctamente.`);
        this.porEliminar.set(null);
        this.eliminando.set(false);
      },
      error: (err) => {
        console.error(err);
        this.error.set(err.error?.mensaje ?? 'Ocurrió un error al eliminar el medicamento.');
        this.porEliminar.set(null);
        this.eliminando.set(false);
      },
    });
  }

  stockBajo(medicamento: IMedicamento): boolean {
    return medicamento.stock < STOCK_MINIMO;
  }

  vencido(medicamento: IMedicamento): boolean {
    return medicamento.fecha_vencimiento < this.hoy;
  }
}
