import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { FormMedicamento } from './form-medicamento';
import { Medicamento } from '../../../services/medicamento';
import { IMedicamento } from '../../../interfaces/imedicamento';

const existente: IMedicamento = {
  id: 3,
  nombre: 'Loratadina 10 mg',
  laboratorio: 'Genfar',
  presentacion: 'Tabletas',
  precio: 4.2,
  stock: 8,
  fecha_vencimiento: '2027-06-30',
  requiere_receta: false,
};

function crear(id: string | null) {
  const servicio = {
    uno: vi.fn(() => of(structuredClone(existente))),
    insertar: vi.fn(() => of({ estado: true, id: 10 })),
    editar: vi.fn(() => of({ estado: true })),
  };
  TestBed.configureTestingModule({
    imports: [FormMedicamento],
    providers: [
      provideRouter([]),
      { provide: Medicamento, useValue: servicio },
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { paramMap: convertToParamMap(id ? { id } : {}) } },
      },
    ],
  });
  const router = TestBed.inject(Router);
  const navegar = vi.spyOn(router, 'navigate').mockResolvedValue(true);
  const fixture = TestBed.createComponent(FormMedicamento);
  const html = fixture.nativeElement as HTMLElement;

  const escribir = (selector: string, valor: string) => {
    const campo = html.querySelector(selector) as HTMLInputElement | HTMLSelectElement;
    campo.value = valor;
    campo.dispatchEvent(new Event(campo.tagName === 'SELECT' ? 'change' : 'input'));
  };
  const enviar = async () => {
    (html.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  };

  return { fixture, html, servicio, navegar, escribir, enviar };
}

describe('FormMedicamento (crear / editar)', () => {
  it('en modo nuevo no consulta al servicio y no inserta si el formulario es inválido', async () => {
    const { fixture, html, servicio, enviar } = crear(null);
    await fixture.whenStable();

    expect(servicio.uno).not.toHaveBeenCalled();
    expect(html.querySelector('.card-header')?.textContent).toContain('Nuevo medicamento');

    await enviar();

    expect(servicio.insertar).not.toHaveBeenCalled();
    expect(html.querySelectorAll('.is-invalid').length).toBeGreaterThan(0);
    expect(html.textContent).toContain('El nombre es requerido.');
  });

  it('inserta un medicamento válido y vuelve al listado con mensaje', async () => {
    const { fixture, servicio, navegar, escribir, enviar } = crear(null);
    await fixture.whenStable();

    escribir('#nombre', 'Ibuprofeno 400 mg');
    escribir('#laboratorio', 'MK');
    escribir('#presentacion', 'Tabletas');
    escribir('#precio', '3.75');
    escribir('#stock', '85');
    escribir('#fecha_vencimiento', '2027-03-10');
    await enviar();

    expect(servicio.insertar).toHaveBeenCalledWith({
      nombre: 'Ibuprofeno 400 mg',
      laboratorio: 'MK',
      presentacion: 'Tabletas',
      precio: 3.75,
      stock: 85,
      fecha_vencimiento: '2027-03-10',
      requiere_receta: false,
    });
    expect(servicio.editar).not.toHaveBeenCalled();
    expect(navegar).toHaveBeenCalledWith(['/'], {
      state: { mensaje: 'Se registró "Ibuprofeno 400 mg" correctamente.' },
    });
  });

  it('rechaza precio y stock fuera del rango permitido', async () => {
    const { fixture, html, servicio, escribir, enviar } = crear(null);
    await fixture.whenStable();

    escribir('#nombre', 'Ibuprofeno 400 mg');
    escribir('#laboratorio', 'MK');
    escribir('#presentacion', 'Tabletas');
    escribir('#precio', '100000');
    escribir('#stock', '1000000');
    escribir('#fecha_vencimiento', '2027-03-10');
    await enviar();

    expect(servicio.insertar).not.toHaveBeenCalled();
    expect(html.textContent).toContain('El precio no puede superar $99,999.99.');
    expect(html.textContent).toContain('El stock no puede superar 999,999 unidades.');
  });

  it('en modo edición carga el registro y lo actualiza con PUT', async () => {
    const { fixture, html, servicio, navegar, escribir, enviar } = crear('3');
    await fixture.whenStable();

    expect(servicio.uno).toHaveBeenCalledWith(3);
    expect((html.querySelector('#nombre') as HTMLInputElement).value).toBe('Loratadina 10 mg');
    expect(html.querySelector('.card-header')?.textContent).toContain('Editar medicamento');

    escribir('#stock', '50');
    await enviar();

    expect(servicio.editar).toHaveBeenCalledWith({ ...existente, stock: 50 });
    expect(servicio.insertar).not.toHaveBeenCalled();
    expect(navegar).toHaveBeenCalledWith(['/'], {
      state: { mensaje: 'Se actualizó "Loratadina 10 mg" correctamente.' },
    });
  });
});
