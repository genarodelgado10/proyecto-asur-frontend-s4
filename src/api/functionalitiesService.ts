export type EstadoFunc = "ACTIVO" | "INACTIVO";

export interface Funcionalidad {
  id: number;
  nombre: string;
  descripcion: string;
  estado: EstadoFunc;
}

const BASE_URL = import.meta.env.VITE_API_BASE ?? "http://localhost:8080";

const commonOpts: RequestInit = {
  credentials: "include",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("jwt") || ""}`,
  },
};

function normEstado(raw: any): EstadoFunc {
  if (raw === true) return "ACTIVO";
  if (raw === false) return "INACTIVO";
  const s = String(raw ?? "").trim().toUpperCase();
  return s === "ACTIVO" ? "ACTIVO" : "INACTIVO";
}

function fromDTO(r: any): Funcionalidad {
  return {
    id: Number(r.id ?? 0),
    nombre: r.nombre ?? "",
    descripcion: r.descripcion ?? "",
    estado: normEstado(r.estado),
  };
}

function toRequest(body: { nombre: string; descripcion: string; estado: boolean }) {
  return {
    nombre: body.nombre,
    descripcion: body.descripcion,
    estado: body.estado,
  };
}

function estadoToQuery(e?: "ACTIVO" | "INACTIVO") {
  if (!e) return undefined;
  return e === "ACTIVO" ? "true" : "false";
}

async function safeError(res: Response) {
  try {
    const data = await res.json();
    return data?.message || data?.error || data?.detalle || null;
  } catch {
    return null;
  }
}

export async function listarFuncionalidades(params?: {
  estado?: "ACTIVO" | "INACTIVO";
  page?: number;
  size?: number;
}): Promise<Funcionalidad[]> {
  const qs = new URLSearchParams();
  const estado = estadoToQuery(params?.estado);
  if (estado !== undefined) qs.set("estado", estado);
  if (params?.page != null) qs.set("page", String(params.page));
  if (params?.size != null) qs.set("size", String(params.size));

  const url = `${BASE_URL}/funcionalidades/listar${qs.toString() ? `?${qs.toString()}` : ""}`;
  const res = await fetch(url, { ...commonOpts, method: "GET" });
  if (!res.ok) throw new Error("Error al obtener las funcionalidades");

  const data = await res.json();
  return (Array.isArray(data) ? data : []).map(fromDTO);
}

export async function obtenerFuncionalidad(id: number): Promise<Funcionalidad> {
  const res = await fetch(`${BASE_URL}/funcionalidades/${id}`, {
    ...commonOpts,
    method: "GET",
  });
  if (!res.ok) {
    const msg = await safeError(res);
    throw new Error(msg || "Error al obtener la funcionalidad");
  }
  return fromDTO(await res.json());
}

export async function crearFuncionalidad(data: {
  nombre: string;
  descripcion: string;
}): Promise<void> {
  const payload = toRequest({
    nombre: data.nombre,
    descripcion: data.descripcion,
    estado: false, 
  });

  const res = await fetch(`${BASE_URL}/funcionalidades/crear`, {
    ...commonOpts,
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const msg = await safeError(res);
    throw new Error(msg || "Error al crear la funcionalidad");
  }
}

export async function actualizarFuncionalidad(
  id: number,
  data: { nombre: string; descripcion: string; estado: EstadoFunc }
): Promise<void> {
  const payload = toRequest({
    nombre: data.nombre,                         
    descripcion: data.descripcion,
    estado: data.estado === "ACTIVO",
  });

  const res = await fetch(`${BASE_URL}/funcionalidades/actualizar/${id}`, {
    ...commonOpts,
    method: "PUT",
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const msg = await safeError(res);
    throw new Error(msg || "Error al actualizar la funcionalidad");
  }
}

export async function bajaLogicaFuncionalidad(id: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/funcionalidades/eliminar/${id}`, {
    ...commonOpts,
    method: "DELETE",
  });
  if (!res.ok) {
    const msg = await safeError(res);
    throw new Error(msg || "Error al dar de baja la funcionalidad");
  }
}

export async function reactivarFuncionalidad(id: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/funcionalidades/reactivar/${id}`, {
    ...commonOpts,
    method: "PATCH",
  });
  if (!res.ok) {
    const msg = await safeError(res);
    throw new Error(msg || "Error al reactivar la funcionalidad");
  }
}
