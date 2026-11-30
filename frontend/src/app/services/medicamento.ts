import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { IMedicamento, IRespuesta } from '../interfaces/imedicamento';

export const API_URL = 'http://localhost/aplicaciones_web/tareas/aw_s5t1/backend/api.php';

@Service()
export class Medicamento {
  private readonly http = inject(HttpClient);

  todos(): Observable<IMedicamento[]> {
    return this.http.get<IMedicamento[]>(API_URL);
  }

  uno(id: number): Observable<IMedicamento> {
    return this.http.get<IMedicamento>(API_URL, { params: { id } });
  }

  insertar(medicamento: IMedicamento): Observable<IRespuesta> {
    return this.http.post<IRespuesta>(API_URL, medicamento);
  }

  editar(medicamento: IMedicamento): Observable<IRespuesta> {
    return this.http.put<IRespuesta>(API_URL, medicamento, {
      params: { id: medicamento.id ?? 0 },
    });
  }

  eliminar(id: number): Observable<IRespuesta> {
    return this.http.delete<IRespuesta>(API_URL, { params: { id } });
  }
}
