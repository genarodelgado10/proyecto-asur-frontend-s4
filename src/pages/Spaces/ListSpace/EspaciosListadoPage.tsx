import { useEffect, useMemo, useState } from "react";
import styles from "./EspaciosListadoPage.module.css";
import { obtainUserAuth } from "@/api/authService";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { motion } from "framer-motion";

import type { Usuario } from "@/types/UsuarioResponse";
/* Tipos */
type FiltroEstado = "todos" | "activos" | "inactivos";

type Espacio = {
    id: number;
    nombre: string;
    capacidad: number;
    precio_socio: number | null;
    precio_no_socio: number | null;
    vigprecio: string | null;
    observacion: string | null;
    estado: boolean;
};

type ApiEspacio = Partial<{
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



function isApiEspacioArray(v: unknown): v is ApiEspacio[] {
    return Array.isArray(v);
}

function mapApiToEspacio(e: ApiEspacio): Espacio {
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

type EditForm = {
    id: number;
    nombre: string;
    capacidad: string;
    precio_socio: string;
    precio_no_socio: string;
    vigprecio: string;
    observacion: string;
};

const BASE_URL= import.meta.env.VITE_API_BASE;

const API = `${BASE_URL}/espacios`;

const commonOpts: RequestInit = {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
};

export default function EspaciosListadoPage() {
    const navigate = useNavigate();


    const [user, setUser] = useState<Usuario | null>(null);

    useEffect(() => {
        (async () => {
            try {
                const u = await obtainUserAuth();
                setUser(u);
            } catch {
                setUser(null);
            }
        })();
    }, []);

    const [items, setItems] = useState<Espacio[]>([]);
    const [error, setError] = useState("");
    const [errorDetail, setErrorDetail] = useState("");

    const [fEstado, setFEstado] = useState<FiltroEstado>("activos");
    const [fNombre, setFNombre] = useState("");

    const [pagina, setPagina] = useState(1);
    const porPagina = 8;

    const [toggleBusyId, setToggleBusyId] = useState<number | null>(null);

    const [confirmBaja, setConfirmBaja] = useState<{ id: number; nombre: string } | null>(null);

    const [activadoOk, setActivadoOk] = useState<string | null>(null);

    const [editOpen, setEditOpen] = useState<EditForm | null>(null);

    const [updateOk, setUpdateOk] = useState<string | null>(null); // nombre del espacio actualizado

    const tienePermiso = () =>
        user?.tipoUsuario === "ADMIN" || user?.tipoUsuario === "AUXILIAR_ADMINISTRATIVO";


    const openEditar = (e: Espacio) => {
        setEditOpen({
            id: e.id,
            nombre: e.nombre,
            capacidad: String(e.capacidad ?? ""),
            precio_socio: e.precio_socio != null ? String(e.precio_socio) : "",
            precio_no_socio: e.precio_no_socio != null ? String(e.precio_no_socio) : "",
            vigprecio: e.vigprecio ? e.vigprecio.substring(0, 10) : "",
            observacion: e.observacion ?? ""
        });
    };

    const closeEditar = () => setEditOpen(null);

    const handleEditChange = (field: keyof EditForm, value: string) => {
        setEditOpen(prev => prev ? { ...prev, [field]: value } : prev);
    };

    const submitEditar = async (ev: React.FormEvent) => {
        ev.preventDefault();
        if (!editOpen) return;

        // payload para DTO de actualización
        const payload = {
            capacidad: Number(editOpen.capacidad),
            precio_socio: Number(editOpen.precio_socio),
            precio_no_socio: Number(editOpen.precio_no_socio),
            vigprecio: editOpen.vigprecio,
            observacion: editOpen.observacion?.trim() ?? ""
        };

        try {
            setToggleBusyId(editOpen.id);

            const res = await fetch(`${API}/actualizar/${editOpen.id}`, {
                method: "PUT",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error(await res.text());

            // Refrescamos y mostramos confirmación
            await fetchEspacios();
            setUpdateOk(editOpen.nombre);
            closeEditar();
        } catch (err) {
            setError("No se pudo actualizar el espacio.");
            setErrorDetail(err instanceof Error ? err.message : String(err));
        } finally {
            setToggleBusyId(null);
        }
    };

    const fetchEspacios = async (): Promise<void> => {
        try {
            setError(""); setErrorDetail("");
            let estadoParam: string | null = null;
            if (fEstado === "activos") estadoParam = "true";
            else if (fEstado === "inactivos") estadoParam = "false";

            const qs = new URLSearchParams();
            if (estadoParam !== null) qs.set("estado", estadoParam);
            if (fNombre.trim()) qs.set("nombre", fNombre.trim());
            qs.set("pagenumber", "0");
            qs.set("pagesize", "1000");

            const res = await fetch(`${API}/listar/filtro?${qs.toString()}`, { credentials: "include" });
            if (!res.ok) throw new Error(await res.text());

            const raw: unknown = await res.json();
            if (!isApiEspacioArray(raw)) throw new Error("Formato de respuesta inválido.");

            setItems(raw.map(mapApiToEspacio));
            setPagina(1);
        } catch (err) {
            setError("No se pudo cargar el listado de espacios.");
            setErrorDetail(err instanceof Error ? err.message : String(err));
        }
    };

    const handleReporteEspacios = async () => {
        try {
            const qs = new URLSearchParams();

            let estadoParam: string | null = null;
            if (fEstado === "activos") estadoParam = "true";
            else if (fEstado === "inactivos") estadoParam = "false";

            if (estadoParam !== null) qs.set("estado", estadoParam);
            if (fNombre.trim()) qs.set("nombre", fNombre.trim());

            const qsStr = qs.toString();
            const url = `${BASE_URL}/reportes/espacios/xlsx${qsStr ? `?${qsStr}` : ""}`;

            const res = await fetch(url, {
                ...commonOpts,
                method: "GET",
            });

            if (!res.ok) {
                console.error("Error al generar reporte de espacios");
                return;
            }

            const blob = await res.blob();

            const { URL: UrlCtor } = window;
            const href = UrlCtor.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = href;
            link.download = "reporte_espacios.xlsx";
            document.body.appendChild(link);
            link.click();
            link.remove();

            UrlCtor.revokeObjectURL(href);
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => { void fetchEspacios(); }, [fEstado]);
    useEffect(() => {
        const t = setTimeout(() => { void fetchEspacios(); }, 350);
        return () => clearTimeout(t);
    }, [fNombre]);

    const filtrados = useMemo(() => {
        let arr = items;
        if (fEstado === "activos") arr = arr.filter(x => x.estado);
        if (fEstado === "inactivos") arr = arr.filter(x => !x.estado);
        if (fNombre.trim()) {
            const q = fNombre.trim().toLowerCase();
            arr = arr.filter(x => x.nombre.toLowerCase().includes(q));
        }
        return arr;
    }, [items, fEstado, fNombre]);

    const totalPaginas = Math.max(1, Math.ceil(filtrados.length / porPagina));
    const pageSlice = filtrados.slice((pagina - 1) * porPagina, (pagina - 1) * porPagina + porPagina);


    const handleToggleEstado = async (esp: Espacio) => {
        //  confirmación
        if (esp.estado) {
            setConfirmBaja({ id: esp.id, nombre: esp.nombre });
            return;
        }

        const target = true; // activar
        try {
            setToggleBusyId(esp.id);
            // UI optimista
            setItems(prev => prev.map(x => (x.id === esp.id ? { ...x, estado: target } : x)));

            const res = await fetch(`${API}/activar/${esp.id}`, { method: "PUT", credentials: "include" });
            if (!res.ok) throw new Error(await res.text());

            await fetchEspacios();
            setActivadoOk(esp.nombre);
        } catch (err) {
            // revertir
            setItems(prev => prev.map(x => (x.id === esp.id ? { ...x, estado: esp.estado } : x)));
            setError("No se pudo actualizar el estado del espacio.");
            setErrorDetail(err instanceof Error ? err.message : String(err));
        } finally {
            setToggleBusyId(null);
        }
    };

    const confirmarBaja = async () => {
        if (!confirmBaja) return;
        const { id } = confirmBaja;
        try {
            setToggleBusyId(id);
            setItems(prev => prev.map(x => (x.id === id ? { ...x, estado: false } : x)));

            const res = await fetch(`${API}/eliminar/${id}`, { method: "DELETE", credentials: "include" });
            if (!res.ok) throw new Error(await res.text());

            setConfirmBaja(null);
            await fetchEspacios();
        } catch (err) {
            // revertir si falló
            setItems(prev => prev.map(x => (x.id === id ? { ...x, estado: true } : x)));
            setError("No se pudo dar de baja el espacio.");
            setErrorDetail(err instanceof Error ? err.message : String(err));
        } finally {
            setToggleBusyId(null);
        }
    };

    const cancelarBaja = () => setConfirmBaja(null);

    return (
        <>
        <Navbar/>
        <motion.div className={styles.card}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
            <div className={styles.titleWrap}>
                <button
                    className={styles.backBtn}
                    onClick={() => navigate("/spaces/menu")}
                    aria-label="Volver al menú de espacios"
                    title="Volver"
                >
                    ‹
                </button>
                <h1 className={styles.title}>Listado de espacios</h1>
            </div>
            {error && (
                <div className={styles.errorBar}>
                    <div>
                        <div>{error}</div>
                        {errorDetail && <div className={styles.errorDetail}>{errorDetail}</div>}
                    </div>
                    <div>
                        <button className={styles.btnGhost} onClick={() => {
                            setError("");
                            setErrorDetail("");
                        }}>
                            Ocultar
                        </button>
                    </div>
                </div>
            )}

            <div className={styles.filterBar}>
                <label className={styles.filterLabel}>Estado</label>
                <select
                    className={styles.select}
                    value={fEstado}
                    onChange={(ev) => {
                        setFEstado(ev.target.value as FiltroEstado);
                        setPagina(1);
                    }}
                >
                    <option value="todos">Todos</option>
                    <option value="activos">Activos</option>
                    <option value="inactivos">Inactivos</option>
                </select>

                <label className={styles.filterLabel} style={{marginLeft: 8}}>Nombre</label>
                <input
                    className={styles.input}
                    placeholder="Buscar por nombre…"
                    value={fNombre}
                    onChange={(ev) => setFNombre(ev.target.value)}
                />
            </div>

            <table className={styles.table}>
                <thead>
                <tr>
                    <th>Nombre</th>
                    <th>Capacidad</th>
                    <th>Precio socio</th>
                    <th>Precio no socio</th>
                    <th>Vigencia precio</th>
                    <th>Acciones</th>
                    <th>Estado</th>
                </tr>
                </thead>
                <tbody>
                {pageSlice.map((e) => (
                    <tr key={e.id}>
                        <td>{e.nombre}</td>
                        <td>{e.capacidad}</td>
                        <td>{e.precio_socio ?? "-"}</td>
                        <td>{e.precio_no_socio ?? "-"}</td>
                        <td>{e.vigprecio ? e.vigprecio.substring(0, 10) : "-"}</td>
                        <td>
                            <div className={styles.actions}>
                                <button className={styles.btnPrimary} onClick={() => openEditar(e)}>Editar</button>
                            </div>
                        </td>
                        <td>
                            <label className={styles.switch} aria-label="Activar/Desactivar espacio">
                                <input
                                    type="checkbox"
                                    checked={e.estado}
                                    disabled={toggleBusyId === e.id}
                                    onChange={() => handleToggleEstado(e)}
                                />
                                <span className={styles.slider}/>
                            </label>
                        </td>
                    </tr>
                ))}
                {pageSlice.length === 0 && (
                    <tr>
                        <td colSpan={7} className={styles.noData}>Sin resultados</td>
                    </tr>
                )}
                </tbody>



            </table>

            {tienePermiso() && (
                <div className={styles.reporte}>
                    <button
                        onClick={handleReporteEspacios}
                        className={styles.reportBtn}
                    >
                        Descargar reporte
                        <img src="/download.svg" />
                    </button>
                </div>
            )}

            <div className={styles.pagination}>
                <button
                    className={styles.pageBtn}
                    disabled={pagina === 1}
                    onClick={() => setPagina(p => Math.max(1, p - 1))}
                >
                    Anterior
                </button>
                <span className={styles.pageInfo}>Página {pagina} de {totalPaginas}</span>
                <button
                    className={styles.pageBtn}
                    disabled={pagina === totalPaginas}
                    onClick={() => setPagina(p => Math.min(totalPaginas, p + 1))}
                >
                    Siguiente
                </button>
            </div>

            {/* Editar espacio */}
            {editOpen && (
                <div className={styles.overlay} role="dialog" aria-modal="true">
                    <div className={styles.modal}>
                        <h3 className={styles.modalTitle}>Modificar espacio — {editOpen.nombre}</h3>

                        <form className={styles.formGrid} onSubmit={submitEditar}>
                            <div className={styles.field}>
                                <label className={styles.label}>Capacidad</label>
                                <input
                                    className={styles.input}
                                    type="number"
                                    min={1}
                                    required
                                    value={editOpen.capacidad}
                                    onChange={(e) => handleEditChange("capacidad", e.target.value)}
                                />
                            </div>

                            <div className={styles.field}>
                                <label className={styles.label}>Precio socio</label>
                                <input
                                    className={styles.input}
                                    type="number"
                                    step="0.01"
                                    min={0}
                                    required
                                    value={editOpen.precio_socio}
                                    onChange={(e) => handleEditChange("precio_socio", e.target.value)}
                                />
                            </div>

                            <div className={styles.field}>
                                <label className={styles.label}>Precio no socio</label>
                                <input
                                    className={styles.input}
                                    type="number"
                                    step="0.01"
                                    min={0}
                                    required
                                    value={editOpen.precio_no_socio}
                                    onChange={(e) => handleEditChange("precio_no_socio", e.target.value)}
                                />
                            </div>

                            <div className={styles.field}>
                                <label className={styles.label}>Vigencia precio</label>
                                <input
                                    className={`${styles.input} ${styles.date}`}
                                    type="date"
                                    required
                                    value={editOpen.vigprecio}
                                    onChange={(e) => handleEditChange("vigprecio", e.target.value)}
                                />
                            </div>

                            <div className={`${styles.field} ${styles.colSpan2}`}>
                                <label className={styles.label}>Observación</label>
                                <textarea
                                    className={styles.textarea}
                                    maxLength={100}
                                    value={editOpen.observacion}
                                    onChange={(e) => handleEditChange("observacion", e.target.value)}
                                    placeholder="Observación (máx. 100 caracteres)"
                                />
                            </div>

                            <div className={styles.modalActions}>
                                <button type="button" className={styles.btnGhost} onClick={closeEditar}>
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className={styles.btnPrimary}
                                    disabled={toggleBusyId === editOpen.id}
                                >
                                    Guardar cambios
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Confirmación de actualización */}
            {updateOk && (
                <div className={styles.overlay} role="dialog" aria-modal="true">
                    <div className={styles.modal}>
                        <h3 className={`${styles.modalTitle} ${styles.successTitle}`}>Cambios guardados</h3>
                        <p className={styles.modalText}>
                            El espacio <strong>{updateOk}</strong> se actualizó correctamente.
                        </p>
                        <div className={styles.modalActions}>
                            <button className={styles.btnPrimary} onClick={() => setUpdateOk(null)}>
                                Entendido
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Confirmación de baja */}
            {confirmBaja && (
                <div className={styles.overlay} role="dialog" aria-modal="true">
                    <div className={styles.modal}>
                        <h3 className={styles.modalTitle}>Dar de baja</h3>
                        <p className={styles.modalText}>
                            ¿Confirmás dar de baja el espacio <strong>{confirmBaja.nombre}</strong>?<br/>
                            No podrá reservarse hasta que lo vuelvas a activar.
                        </p>
                        <div className={styles.modalActions}>
                            <button className={styles.btnGhost} onClick={cancelarBaja}>No, cancelar</button>
                            <button
                                className={styles.btnDanger}
                                onClick={confirmarBaja}
                                disabled={toggleBusyId === confirmBaja.id}
                            >
                                Sí, dar de baja
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Confirmacion de activar espacio */}
            {activadoOk && (
                <div className={styles.overlay} role="dialog" aria-modal="true">
                    <div className={styles.modal}>
                        <h3 className={`${styles.modalTitle} ${styles.successTitle}`}>Espacio activado</h3>
                        <p className={styles.modalText}>
                            El espacio <strong>{activadoOk}</strong> fue activado correctamente.
                        </p>
                        <div className={styles.modalActions}>
                            <button className={styles.btnPrimary} onClick={() => setActivadoOk(null)}>
                                Entendido
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </motion.div>
        </>
        
    );
}