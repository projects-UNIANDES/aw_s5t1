import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { Medicamentos } from './medicamentos';
import { Medicamento } from '../../services/medicamento';
import { IMedicamento } from '../../interfaces/imedicamento';

const datos: IMedicamento[] = [
  {
    id: 1,
    nombre: 'Paracetamol 500 mg',
    laboratorio: 'Genfar',
    presentacion: 'Tabletas',
    precio: 2.5,
    stock: 120,
    fecha_vencimiento: '2099-08-15',
    requiere_receta: false,
  },
  {
    id: 2,
    nombre: 'Amoxicilina 500 mg',
    laboratorio: 'Bayer',
    presentacion: 'Cápsulas',
    precio: 8.9,
    stock: 5,
    fecha_vencimiento: '2000-01-01',
    requiere_receta: true,
  },
];

describe('Medicamentos (listado)', () => {
  let fixture: ComponentFixture<Medicamentos>;
  let servicio: { todos: ReturnType<typeof vi.fn>; eliminar: ReturnType<typeof vi.fn> };

  const filas = () =>
    Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr'),
    ) as HTMLElement[];

  beforeEach(async () => {
    servicio = {
      todos: vi.fn(() => of(structuredClone(datos))),
      eliminar: vi.fn(() => of({ estado: true })),
    };
    await TestBed.configureTestingModule({
      imports: [Medicamentos],
      providers: [provideRouter([]), { provide: Medicamento, useValue: servicio }],
    }).compileComponents();

    fixture = TestBed.createComponent(Medicamentos);
    await fixture.whenStable();
  });

  it('llena la tabla con los medicamentos del servicio', () => {
    expect(servicio.todos).toHaveBeenCalledTimes(1);
    expect(filas().length).toBe(2);
    expect(filas()[0].textContent).toContain('Paracetamol 500 mg');
    expect(filas()[1].textContent).toContain('Amoxicilina 500 mg');
  });

  it('marca stock bajo y medicamentos vencidos', () => {
    expect(filas()[0].textContent).not.toContain('Bajo');
    expect(filas()[0].textContent).not.toContain('Vencido');
    expect(filas()[1].textContent).toContain('Bajo');
    expect(filas()[1].textContent).toContain('Vencido');
  });

  it('filtra la tabla con el buscador', async () => {
    const input = (fixture.nativeElement as HTMLElement).querySelector(
      'input[type=search]',
    ) as HTMLInputElement;
    input.value = 'bayer';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(filas().length).toBe(1);
    expect(filas()[0].textContent).toContain('Amoxicilina');
  });

  it('elimina un medicamento después de confirmar en el modal', async () => {
    const botonEliminar = filas()[1].querySelector(
      'button.btn-outline-danger',
    ) as HTMLButtonElement;
    botonEliminar.click();
    await fixture.whenStable();

    const modal = (fixture.nativeElement as HTMLElement).querySelector('.modal') as HTMLElement;
    expect(modal.textContent).toContain('Amoxicilina 500 mg');
    (modal.querySelector('.modal-footer .btn-danger') as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(servicio.eliminar).toHaveBeenCalledWith(2);
    expect(filas().length).toBe(1);
    expect((fixture.nativeElement as HTMLElement).querySelector('.modal')).toBeNull();
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('.alert-success')?.textContent,
    ).toContain('Se eliminó "Amoxicilina 500 mg"');
  });

  it('no elimina si se cancela el modal', async () => {
    (filas()[1].querySelector('button.btn-outline-danger') as HTMLButtonElement).click();
    await fixture.whenStable();
    (
      (fixture.nativeElement as HTMLElement).querySelector(
        '.modal-footer .btn-secondary',
      ) as HTMLButtonElement
    ).click();
    await fixture.whenStable();

    expect(servicio.eliminar).not.toHaveBeenCalled();
    expect(filas().length).toBe(2);
  });
});
