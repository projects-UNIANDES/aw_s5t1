import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Medicamento } from '../../../services/medicamento';
import { IMedicamento } from '../../../interfaces/imedicamento';

@Component({
  selector: 'app-form-medicamento',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './form-medicamento.html',
})
export class FormMedicamento implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly servicio = inject(Medicamento);
  private readonly router = inject(Router);
  private readonly ruta = inject(ActivatedRoute);

  protected readonly presentaciones = [
    'Tabletas',
    'Cápsulas',
    'Jarabe',
    'Suspensión',
    'Inyectable',
    'Inhalador',
    'Crema',
    'Gotas',
  ];

  protected readonly id = signal(0);
  protected readonly esEdicion = computed(() => this.id() > 0);
  protected readonly cargando = signal(false);
  protected readonly guardando = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly frmMedicamento = this.fb.group({
    nombre: ['', [Validators.required, Validators.maxLength(100)]],
    laboratorio: ['', [Validators.required, Validators.maxLength(100)]],
    presentacion: ['', Validators.required],
    precio: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(0.01),
      Validators.max(99999.99),
    ]),
    stock: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(0),
      Validators.max(999999),
      Validators.pattern(/^\d+$/),
    ]),
    fecha_vencimiento: ['', Validators.required],
    requiere_receta: [false],
  });

  ngOnInit(): void {
    this.id.set(Number(this.ruta.snapshot.paramMap.get('id')) || 0);
    if (this.esEdicion()) {
      this.cargarMedicamento();
    }
  }

  private cargarMedicamento(): void {
    this.cargando.set(true);
    this.servicio.uno(this.id()).subscribe({
      next: (medicamento) => {
        this.frmMedicamento.patchValue(medicamento);
        this.cargando.set(false);
      },
      error: (err) => {
        console.error(err);
        this.error.set(err.error?.mensaje ?? 'Ocurrió un error al cargar la información.');
        this.cargando.set(false);
      },
    });
  }

  invalido(campo: string): boolean {
    const control = this.frmMedicamento.get(campo);
    return !!control && control.invalid && control.touched;
  }

  grabar(): void {
    if (this.frmMedicamento.invalid) {
      this.frmMedicamento.markAllAsTouched();
      return;
    }

    const valores = this.frmMedicamento.getRawValue();
    const medicamento: IMedicamento = {
      nombre: valores.nombre!.trim(),
      laboratorio: valores.laboratorio!.trim(),
      presentacion: valores.presentacion!,
      precio: Number(valores.precio),
      stock: Number(valores.stock),
      fecha_vencimiento: valores.fecha_vencimiento!,
      requiere_receta: !!valores.requiere_receta,
    };

    const peticion = this.esEdicion()
      ? this.servicio.editar({ ...medicamento, id: this.id() })
      : this.servicio.insertar(medicamento);

    this.guardando.set(true);
    this.error.set(null);
    peticion.subscribe({
      next: (respuesta) => {
        this.guardando.set(false);
        if (respuesta.estado) {
          const accion = this.esEdicion() ? 'actualizó' : 'registró';
          this.router.navigate(['/'], {
            state: { mensaje: `Se ${accion} "${medicamento.nombre}" correctamente.` },
          });
        } else {
          this.error.set('No se pudo guardar el medicamento.');
        }
      },
      error: (err) => {
        console.error(err);
        this.guardando.set(false);
        this.error.set(err.error?.mensaje ?? 'Ocurrió un error al guardar.');
      },
    });
  }
}
