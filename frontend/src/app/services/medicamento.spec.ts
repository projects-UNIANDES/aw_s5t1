import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_URL, Medicamento } from './medicamento';
import { IMedicamento } from '../interfaces/imedicamento';

const ejemplo: IMedicamento = {
  id: 7,
  nombre: 'Paracetamol 500 mg',
  laboratorio: 'Genfar',
  presentacion: 'Tabletas',
  precio: 2.5,
  stock: 120,
  fecha_vencimiento: '2027-08-15',
  requiere_receta: false,
};

describe('Medicamento (servicio)', () => {
  let servicio: Medicamento;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    servicio = TestBed.inject(Medicamento);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('todos() hace GET a la API y devuelve la lista', () => {
    let resultado: IMedicamento[] = [];
    servicio.todos().subscribe((lista) => (resultado = lista));

    const req = http.expectOne(API_URL);
    expect(req.request.method).toBe('GET');
    req.flush([ejemplo]);

    expect(resultado).toEqual([ejemplo]);
  });

  it('uno() hace GET con el id como parámetro ?id=', () => {
    servicio.uno(7).subscribe();

    const req = http.expectOne(`${API_URL}?id=7`);
    expect(req.request.method).toBe('GET');
    req.flush(ejemplo);
  });

  it('insertar() hace POST con el medicamento en el cuerpo', () => {
    const { id, ...nuevo } = ejemplo;
    servicio.insertar(nuevo).subscribe();

    const req = http.expectOne(API_URL);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(nuevo);
    req.flush({ estado: true, id: 8 });
  });

  it('editar() hace PUT con ?id= y el medicamento en el cuerpo', () => {
    servicio.editar(ejemplo).subscribe();

    const req = http.expectOne(`${API_URL}?id=7`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(ejemplo);
    req.flush({ estado: true });
  });

  it('eliminar() hace DELETE con ?id=', () => {
    servicio.eliminar(7).subscribe();

    const req = http.expectOne(`${API_URL}?id=7`);
    expect(req.request.method).toBe('DELETE');
    req.flush({ estado: true });
  });
});
