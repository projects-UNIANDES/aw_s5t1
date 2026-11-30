import { Routes } from '@angular/router';
import { Medicamentos } from './views/medicamentos/medicamentos';
import { FormMedicamento } from './views/medicamentos/form-medicamento/form-medicamento';

export const routes: Routes = [
  { path: '', component: Medicamentos, pathMatch: 'full', title: 'Medicamentos' },
  { path: 'nuevo-medicamento', component: FormMedicamento, title: 'Nuevo medicamento' },
  { path: 'editar-medicamento/:id', component: FormMedicamento, title: 'Editar medicamento' },
  { path: '**', redirectTo: '' },
];
