export interface TipoActividad {
  id: number;
  nombre: string;
  descripcion?: string;
  fecBaja?: string | null;
  razonBaja?: string | null;
  comentario?: string | null;
  estado?: boolean;
}
