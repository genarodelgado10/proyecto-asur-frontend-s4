
export interface Acceso {
  idPerfil: number;
  idFuncionalidad: number;
  funcionalidad: string;
  descripcion?: string;
}

export type PerfilSlim = { id: number; nombre: string };

const BASE_URL = import.meta.env.VITE_API_BASE ?? "http://localhost:8080";


function authHeaders(): HeadersInit {
  const jwt = localStorage.getItem("jwt") || "";
  return {
    "Content-Type": "application/json",
    Authorization: jwt ? `Bearer ${jwt}` : "",
  };
}


async function safeError(res: Response) {
  try {
    const data = await res.json();
    return data?.message || data?.error || data?.detalle || null;
  } catch {
    return null;
  }
}


function unwrap<T = any>(data: any): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && Array.isArray(data.content)) return data.content as T[];
  return [];
}


export async function getPerfilesSlim(): Promise<PerfilSlim[]> {
  
  const url = `${BASE_URL}/perfiles/listar?estado=true&page=0&size=1000`;

  const res = await fetch(url, {
    method: "GET",
    credentials: "include",
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error((await safeError(res)) || "Error al obtener perfiles");

  const raw = await res.json();
  const data = unwrap(raw);

  return data.map((p: any) => ({
    id: Number(p.id ?? p.id_perfil ?? p.perfilId ?? 0),
    nombre: String(p.nombre ?? p.nom_perfil ?? p.name ?? "—").trim(),
  }));
}

export async function getAccesosByPerfil(
  idPerfil: number,
  nombrePerfil?: string
): Promise<Acceso[]> {
  const res = await fetch(`${BASE_URL}/acceso-funcionalidades`, {
    method: "GET",
    credentials: "include",
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error((await safeError(res)) || "Error al obtener accesos");

  const items = await res.json();
  const listado: any[] = Array.isArray(items) ? items : [];

  const norm = (s: any) => String(s ?? "").toLowerCase().trim();

  const getPerfilId = (x: any) =>
    Number(x?.perfil?.id ?? x?.id_perfil ?? x?.perfilId ?? 0);

  const getPerfilNombre = (x: any) =>
    norm(x?.perfil?.nombre ?? x?.perfil?.nom_perfil ?? x?.perfilNombre);

  const getFunc = (x: any) => ({
    id: Number(x?.funcionalidad?.id ?? x?.id_funcionalidad ?? 0),
    nombre: String(x?.funcionalidad?.nombre ?? x?.funcionalidadNombre ?? "").trim(),
    descripcion: x?.funcionalidad?.descripcion ?? x?.descripcion ?? "",
  });

  const nombrePerfNorm = norm(nombrePerfil);

  const filtrados = listado.filter((x) => {
    const sameId = idPerfil > 0 && getPerfilId(x) === idPerfil;
    const sameName = !!nombrePerfNorm && getPerfilNombre(x) === nombrePerfNorm;
    return sameId || sameName;
  });

  return filtrados.map((x) => {
    const f = getFunc(x);
    return {
      idPerfil,
      idFuncionalidad: f.id,
      funcionalidad: f.nombre,
      descripcion: f.descripcion,
    };
  });
}

export async function setAccesoPerfil(idPerfil: number, idFuncionalidad: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/acceso-funcionalidades`, {
    method: "POST",
    credentials: "include",
    headers: authHeaders(),
    body: JSON.stringify({ idPerfil, idFuncionalidad }),
  });
  if (!res.ok) throw new Error((await safeError(res)) || "Error al registrar acceso");
}

export async function removeAcceso(idPerfil: number, idFuncionalidad: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/acceso-funcionalidades`, {
    method: "DELETE",
    credentials: "include",
    headers: authHeaders(),
    body: JSON.stringify({ idPerfil, idFuncionalidad }),
  });
  if (!res.ok) throw new Error((await safeError(res)) || "Error al eliminar acceso");
}

export async function updateAcceso(
  idPerfil: number,
  oldIdFuncionalidad: number,
  newIdFuncionalidad: number
): Promise<void> {
  const res = await fetch(
    `${BASE_URL}/acceso-funcionalidades/${idPerfil}/${oldIdFuncionalidad}`,
    {
      method: "PUT",
      credentials: "include",
      headers: authHeaders(),
      body: JSON.stringify({ idPerfil, idFuncionalidad: newIdFuncionalidad }),
    }
  );
  if (!res.ok) throw new Error((await safeError(res)) || "Error al modificar acceso");
}
