export type Espacio = {
    id: number;
    nombre: string;
    capacidad: number;
    precio_socio: number | null;
    precio_no_socio: number | null;
    vigprecio: string | null;
    observacion: string | null;
    estado: boolean;
};

export type ApiEspacio = Partial<{
    id: number;
    id_espacio: number;
    nombre: string;
    nom_espacio: string;
    capacidad: number;
    estado: boolean;

    precio_socio: number | null;
    precioSocio: number | null;
    precio_no_socio: number | null;
    precioNoSocio: number | null;

    vigprecio: string | null;
    vigPrecio: string | null;

    observacion: string | null;
    esp_observacion: string | null;
}>;

export function isApiEspacioArray(v: unknown): v is ApiEspacio[] {
    return Array.isArray(v);
}

export function mapApiToEspacio(e: ApiEspacio): Espacio {
    return {
        id: e.id ?? e.id_espacio ?? 0,
        nombre: e.nombre ?? e.nom_espacio ?? "",
        capacidad: e.capacidad ?? 0,
        precio_socio: (e.precio_socio ?? e.precioSocio) ?? null,
        precio_no_socio: (e.precio_no_socio ?? e.precioNoSocio) ?? null,
        vigprecio: (e.vigprecio ?? e.vigPrecio) ?? null,
        observacion: (e.observacion ?? e.esp_observacion) ?? "",
        estado: Boolean(e.estado),
    };
}

export const ESPACIOS_API = "http://localhost:8080/espacios";