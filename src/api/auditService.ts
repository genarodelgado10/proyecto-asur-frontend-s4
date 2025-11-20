
export interface RegistroAuditoria {
  id: number;
  fechaHora: string;
  usuario: string;
  operacion: string;
  terminal: string;
  modulo?: string;   
  idUsuario?: number; 
}

const BASE_URL = import.meta.env.VITE_API_BASE ?? "http://localhost:8080";

const commonOpts: RequestInit = {
  credentials: "include",
  headers: {
    "Content-Type": "application/json",
  },
};

function fromDTO(r: any): RegistroAuditoria {
  const idUsuarioRaw = r.idUsuario ?? r.id_usuario ?? null;
  const idUsuarioNum =
    idUsuarioRaw !== null && idUsuarioRaw !== undefined
      ? Number(idUsuarioRaw)
      : undefined;

  return {
    id: Number(r.id ?? r.idAuditoria ?? r.id_aud_usuario ?? 0),
    fechaHora: r.fechaHora ?? r.fecha_hora ?? r.fecha ?? "",
    usuario:
      r.nombreUsuario ?? 
      r.nomUsuario ??
      r.usuario ??
      (idUsuarioNum !== undefined
        ? `Usuario #${idUsuarioNum}`
        : "Desconocido"),
    operacion: String(r.operacion ?? "").toUpperCase(),
    terminal: r.terminal ?? r.ip ?? "",
    modulo: r.tablaAfectada ?? r.tabla_afectada ?? r.modulo ?? r.tabla ?? undefined,
    idUsuario: idUsuarioNum,
  };
}

export async function listarAuditoria(params?: {
  usuario?: string;
  fechaDesde?: string;
  fechaHasta?: string;
  operacion?: string;
  page?: number;
  size?: number;
}): Promise<RegistroAuditoria[]> {
  const qs = new URLSearchParams();

  if (params?.usuario) qs.set("usuario", params.usuario);
  if (params?.fechaDesde) qs.set("desde", params.fechaDesde);
  if (params?.fechaHasta) qs.set("hasta", params.fechaHasta);
  if (params?.operacion) qs.set("operacion", params.operacion);
  if (params?.page != null) qs.set("page", String(params.page));
  if (params?.size != null) qs.set("size", String(params.size));

  const url = `${BASE_URL}/auditorias/listar${
    qs.toString() ? `?${qs.toString()}` : ""
  }`;

  const res = await fetch(url, { ...commonOpts, method: "GET" });
  if (!res.ok) {
    throw new Error("Error al obtener la auditoría");
  }

  const data = await res.json();

  
  const items: any[] = Array.isArray(data) ? data : data?.content ?? [];
  return items.map(fromDTO);
}


export async function obtenerMapaUsuarios(): Promise<Record<number, string>> {
  const url = `${BASE_URL}/auditorias/usuarios/mapa-id-nombre`;

  const res = await fetch(url, { ...commonOpts, method: "GET" });
  if (!res.ok) {
    throw new Error("Error al obtener el mapa de usuarios");
  }


  const data = (await res.json()) as Record<string, string>;

  const mapa: Record<number, string> = {};
  Object.entries(data).forEach(([key, value]) => {
    const id = Number(key);
    if (!Number.isNaN(id)) {
      mapa[id] = String(value);
    }
  });

  return mapa;
}


export async function descargarReporteAuditoria(params?: {
  idUsuario?: number;
  operacion?: string;
  fechaDesde?: string; 
  fechaHasta?: string; 
}): Promise<Blob> {
  const qs = new URLSearchParams();

  if (params?.idUsuario != null) qs.set("idUsuario", String(params.idUsuario));
  if (params?.operacion) qs.set("operacion", params.operacion);
  if (params?.fechaDesde) qs.set("desde", params.fechaDesde);
  if (params?.fechaHasta) qs.set("hasta", params.fechaHasta);

  const url = `${BASE_URL}/reportes/auditorias/xlsx${
    qs.toString() ? `?${qs.toString()}` : ""
  }`;

  const res = await fetch(url, {
    ...commonOpts,
    method: "GET",
  });

  if (!res.ok) {
    throw new Error("Error al descargar el reporte de auditoría");
  }

  return await res.blob();
}
