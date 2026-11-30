# Farmacia Salud+ — CRUD de medicamentos (Semana 5, Tarea 1)

CRUD completo (listar, buscar, crear, editar y eliminar) de la entidad **Medicamento** con
Angular 22 + Bootstrap 5.0 en el frontend y PHP (mysqli) + MySQL en el backend.

## Estructura

```
backend/
  farmacia.sql      # Base de datos "farmacia", tabla "medicamentos" y datos de ejemplo
  conexion.php      # Conexión mysqli
  medicamento.php   # Clase Medicamento: listar, buscar, insertar, actualizar, eliminar
  api.php           # API REST: GET / POST / PUT / DELETE (?id=)
frontend/src/app/
  interfaces/imedicamento.ts         # Modelo IMedicamento
  services/medicamento.ts            # Servicio HttpClient (URL de la API en API_URL)
  views/medicamentos/                # Tabla con búsqueda y eliminación con confirmación
  views/medicamentos/form-medicamento/  # Formulario reactivo para crear y editar
  componentes/navbar, footer
```

## Puesta en marcha

1. Inicie Apache y MySQL en Laragon.
2. Ejecute `backend/farmacia.sql` en MySQL (HeidiSQL o phpMyAdmin).
3. Revise las credenciales en `backend/conexion.php` (por defecto `root` / `root`).
4. Revise `API_URL` en `frontend/src/app/services/medicamento.ts`; por defecto:
   `http://localhost/aplicaciones_web/tareas/aw_s5t1/backend/api.php`
5. Frontend:

```bash
cd frontend
npm install
npm start        # http://localhost:4200
npm test -- --watch=false
```

## API

| Método | URL             | Acción                    |
| ------ | --------------- | ------------------------- |
| GET    | `api.php`       | Lista todos               |
| GET    | `api.php?id=1`  | Obtiene uno (404 si no existe) |
| POST   | `api.php`       | Inserta (JSON en el cuerpo) |
| PUT    | `api.php?id=1`  | Actualiza (JSON en el cuerpo) |
| DELETE | `api.php?id=1`  | Elimina                   |
