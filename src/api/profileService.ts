
export type EstadoPerfil = "ACTIVO" | "INACTIVO" | "ELIMINADO";

export interface Perfil {
  id: number;
  nombre: string;
  descripcion: string;
  estado: EstadoPerfil;
}

const BASE_URL = import.meta.env.VITE_API_BASE ?? "http://localhost:8080";
const commonOpts: RequestInit = {
  credentials: "include", 
  headers: { "Content-Type": "application/json" },
};


function normEstado(raw: any): EstadoPerfil {
  if (raw === true) return "ACTIVO";
  if (raw === false) return "INACTIVO";
  const s = String(raw ?? "").trim().toUpperCase();
  if (s === "ACTIVO") return "ACTIVO";
  if (s === "INACTIVO") return "INACTIVO";
  if (s === "ELIMINADO") return "ELIMINADO";
  return "INACTIVO";
}

function fromPerfilResponse(r: any): Perfil {
  return {
    id: Number(r.id ?? r.id_perfil ?? r.idPerfil ?? 0),
    nombre: r.nombre ?? r.nom_perfil ?? r.nomPerfil ?? "",
    descripcion: r.descripcion ?? r.des_perfil ?? r.desPerfil ?? "",
    estado: normEstado(r.estado ?? r.per_estado ?? r.activo ?? r.isActivo),
  };
}


function toPerfilRequest(body: { nombre: string; descripcion: string }) {
  return {
    nom_perfil: body.nombre,
    des_perfil: body.descripcion,
  };
}


function estadoToQuery(e?: "ACTIVO" | "INACTIVO") {
  if (!e) return undefined;
  return String(e === "ACTIVO");
}




export async function listarPerfiles(params?: {
  estado?: "ACTIVO" | "INACTIVO";
  page?: number;
  size?: number;
}): Promise<Perfil[]> {
  const qs = new URLSearchParams();
  const estadoQ = estadoToQuery(params?.estado);
  if (estadoQ !== undefined) qs.set("estado", estadoQ);
  if (params?.page != null) qs.set("page", String(params.page));
  if (params?.size != null) qs.set("size", String(params.size));

  const url = `${BASE_URL}/perfiles/listar${qs.toString() ? `?${qs.toString()}` : ""}`;
  const res = await fetch(url, { ...commonOpts, method: "GET" });
  if (!res.ok) throw new Error("Error al obtener los perfiles");

  const data = await res.json();
  const items = Array.isArray(data) ? data : (data?.content ?? []);
  return items.map(fromPerfilResponse);
}

export async function obtenerPerfil(id: number): Promise<Perfil> {
  const res = await fetch(`${BASE_URL}/perfiles/${id}`, { ...commonOpts, method: "GET" });
  if (!res.ok) throw new Error("Error al obtener el perfil");
  const data = await res.json();
  return fromPerfilResponse(data);
}

export async function crearPerfil(data: { nombre: string; descripcion: string }): Promise<void> {
  const payload = toPerfilRequest(data);
  console.log("POST /perfiles/crear payload:", payload);

  const res = await fetch(`${BASE_URL}/perfiles/crear`, {
    ...commonOpts,
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const msg = await safeError(res);
    throw new Error(msg || "Error al crear el perfil");
  }
}

export async function actualizarPerfil(
  id: number,
  data: { nombre: string; descripcion: string }
): Promise<void> {
  const payload = toPerfilRequest(data);
  console.log(`PUT /perfiles/actualizar/${id} payload:`, payload);

  const res = await fetch(`${BASE_URL}/perfiles/actualizar/${id}`, {
    ...commonOpts,
    method: "PUT",
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const msg = await safeError(res);
    throw new Error(msg || "Error al actualizar el perfil");
  }
}

export async function eliminarPerfil(id: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/perfiles/eliminar/${id}`, { ...commonOpts, method: "DELETE" });
  if (!res.ok) {
    const msg = await safeError(res);
    throw new Error(msg || "Error al eliminar el perfil");
  }
}

export async function reactivarPerfil(id: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/perfiles/activar/${id}`, {
    ...commonOpts,
    method: "PATCH",
  });
  if (!res.ok) {
    const msg = await safeError(res);
    throw new Error(msg || "Error al reactivar el perfil");
  }
}

async function safeError(res: Response) {
  try {
    const data = await res.json();
    return data?.message || data?.error || data?.detalle || null;
  } catch {
    return null;
  }
}
