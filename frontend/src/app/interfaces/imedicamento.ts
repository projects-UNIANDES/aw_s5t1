export interface IMedicamento {
  id?: number;
  nombre: string;
  laboratorio: string;
  presentacion: string;
  precio: number;
  stock: number;
  fecha_vencimiento: string;
  requiere_receta: boolean;
}

export interface IRespuesta {
  estado: boolean;
  id?: number;
  mensaje?: string;
}
