export interface TipoActividad {
  id: number;
  tipo_act_nombre: string;
  descripcion?: string;
  fecBaja?: string | null;
  razonBaja?: string | null;
  comentario?: string | null;
  estado?: boolean;
}
