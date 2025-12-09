import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./EspaciosListadoPage.module.css";
import { motion } from "framer-motion";
import type { Usuario } from "@/types/UsuarioResponse";
import { obtainUserAuth } from "@/api/authService";

import {
    ESPACIOS_API,
    isApiEspacioArray,
    mapApiToEspacio,
    type Espacio,
} from "./espaciosShared";
import Navbar from "@/components/Navbar";

const API_BASE = "http://localhost:8080";
const RESERVAS_API = `${API_BASE}/reservaespacios`;
const REPORTES_API = `${API_BASE}/reportes`;

const commonOpts: RequestInit = {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
};

/* Tipos para reservas  */

type FiltroTipo = "todas" | "reservas" | "cancelaciones";

type ApiReserva = {

    // común
    id: number;
    duracion: number;
    resCancelada: boolean;

    //  admin
    fechaReserva?: string;
    horaReserva?: string;
    cantidadPersonas?: number;
    impPagado?: number | string;
    impAPagar?: number | string;
    saldoPend?: number | string;
    idEspacio?: number;
    idUsuario?: number;

    // socio / no socio
    nombreEspacio?: string;
    fecha_reserva?: string;
    hora_reserva?: string;
    cantidad_personas?: number;
    imp_pagado?: number | string;
    imp_a_pagar?: number | string;
    saldo_pend?: number | string;
};

type Reserva = {
    id: number;
    fecha: string;
    hora: string;
    espacioId: number | null;
    espacioNombre: string;
    usuarioId: number | null;
    duracion: number;
    cantidadPersonas: number;
    impPagado: number | null;
    impAPagar: number | null;
    saldoPendiente: number | null;
    resCancelada: boolean;
};

function isApiReservaArray(v: unknown): v is ApiReserva[] {
    return Array.isArray(v);
}

// BigDecimal → number
function parseMonto(v: unknown): number | null {
    if (typeof v === "number") return v;
    if (typeof v === "string" && v.trim() !== "" && !isNaN(Number(v))) {
        return Number(v);
    }
    return null;
}

function mapApiToReserva(r: ApiReserva): Reserva {
    const fecha = (r.fechaReserva ?? r.fecha_reserva ?? "") as string;
    const hora = (r.horaReserva ?? r.hora_reserva ?? "") as string;

    const impPagado = parseMonto(r.impPagado ?? r.imp_pagado);
    const impAPagar = parseMonto(r.impAPagar ?? r.imp_a_pagar);
    let saldo = parseMonto(r.saldoPend ?? r.saldo_pend);

    if (saldo === null && impAPagar !== null && impPagado !== null) {
        saldo = impAPagar - impPagado;
    }

    // IDs y nombres
    const espacioId =
        typeof r.idEspacio === "number" ? r.idEspacio : null;
    const usuarioId =
        typeof r.idUsuario === "number" ? r.idUsuario : null;

    const espacioNombre = r.nombreEspacio ?? "";

    const cantidadPersonas =
        r.cantidadPersonas ?? r.cantidad_personas ?? 0;

    return {
        id: r.id,
        fecha,
        hora,
        espacioId,
        espacioNombre,
        usuarioId,
        duracion: r.duracion ?? 0,
        cantidadPersonas,
        impPagado,
        impAPagar,
        saldoPendiente: saldo,
        resCancelada: Boolean(r.resCancelada),
    };
}

/* Página principal  */

export default function ReservasListadoPage() {
    const navigate = useNavigate();

    // carga usuario
    const [user, setUser] = useState<Usuario | null>(null);
    const [userLoading, setUserLoading] = useState(true);

    useEffect(() => {
        (async () => {
            try {
                const u = await obtainUserAuth();
                setUser(u);
            } finally {
                setUserLoading(false);
            }
        })();
    }, []);

    // datos
    const [reservas, setReservas] = useState<Reserva[]>([]);
    const [error, setError] = useState("");
    const [errorDetail, setErrorDetail] = useState("");

    // abonar monto reserva
    const [abonoReserva, setAbonoReserva] = useState<Reserva | null>(null);
    const [abonoMonto, setAbonoMonto] = useState<string>("");
    const [abonoError, setAbonoError] = useState<string>("");

    // cancelar reserva
    const [cancelReserva, setCancelReserva] = useState<Reserva | null>(null);
    const [cancelError, setCancelError] = useState<string>("");

    //activar reserva
    const [activarReserva, setActivarReserva] = useState<Reserva | null>(null);
    const [activarError, setActivarError] = useState<string>("");

    // filtros
    const [fFechaDesde, setFFechaDesde] = useState("");
    const [fFechaHasta, setFFechaHasta] = useState("");
    const [fTipo, setFTipo] = useState<FiltroTipo>("todas");
    const [fEspaciosIds, setFEspaciosIds] = useState<string[]>([]);

    // espacios para filtro
    const [espacios, setEspacios] = useState<Espacio[]>([]);
    const [errorEspacios, setErrorEspacios] = useState("");

    // paginación simple
    const [pagina, setPagina] = useState(1);
    const porPagina = 6;

    const [loading, setLoading] = useState(false);

    // tipo de usuario
    const tipoUsuario = user?.tipoUsuario;
    const esAdminLike =
        tipoUsuario === "ADMIN" || tipoUsuario === "AUXILIAR_ADMINISTRATIVO";

    const espaciosIndex = useMemo(() => {
        const m = new Map<number, string>();
        espacios.forEach((e) => m.set(e.id, e.nombre));
        return m;
    }, [espacios]);

    const espacioNombreModal =
        abonoReserva
            ? abonoReserva.espacioNombre ||
            (abonoReserva.espacioId != null
                ? espaciosIndex.get(abonoReserva.espacioId as number) ?? "-"
                : "-")
            : "-";

    const espacioNombreModalCancel =
        cancelReserva
            ? cancelReserva.espacioNombre ||
            (cancelReserva.espacioId != null
                ? espaciosIndex.get(cancelReserva.espacioId as number) ?? "-"
                : "-")
            : "-";

    const espacioNombreModalActivar =
        activarReserva
            ? activarReserva.espacioNombre ||
            (activarReserva.espacioId != null
                ? espaciosIndex.get(activarReserva.espacioId as number) ?? "-"
                : "-")
            : "-";

    /* Carga de espacios para el filtro (solo admin) */

    const fetchEspaciosFiltro = async () => {
        try {
            setErrorEspacios("");

            const res = await fetch(`${ESPACIOS_API}/listar/activos-reserva`, {
                credentials: "include",
            });

            if (!res.ok) {
                const msg = await res.text();
                console.error(msg);
                setErrorEspacios(msg || "No se pudo cargar el listado de espacios.");
                return;
            }

            const raw: unknown = await res.json();

            if (!isApiEspacioArray(raw)) {
                console.error("Formato de respuesta inválido (espacios).", raw);
                setErrorEspacios("Formato de respuesta inválido (espacios).");
                return;
            }

            const mapped = raw.map(mapApiToEspacio);
            setEspacios(mapped);
        } catch (err) {
            console.error(err);
            setErrorEspacios(
                err instanceof Error
                    ? err.message
                    : "No se pudo cargar el listado de espacios."
            );
        }
    };

    useEffect(() => {
        if (!esAdminLike) return; // solo admin  cargan espacios para filtros
        void fetchEspaciosFiltro();
    }, [esAdminLike]);

    /* Carga de reservas  */



    const buildReservasQueryString = () => {
        const qs = new URLSearchParams();

        if (fTipo === "reservas") {
            qs.set("resCancelada", "false");
        } else if (fTipo === "cancelaciones") {
            qs.set("resCancelada", "true");
        }

        if (fFechaDesde) qs.set("fechaDesde", fFechaDesde);
        if (fFechaHasta) qs.set("fechaHasta", fFechaHasta);

        fEspaciosIds.forEach((id) => qs.append("espaciosIds", id));

        return qs.toString();
    };

    const fetchReservas = async () => {
        try {
            setLoading(true);
            setError("");
            setErrorDetail("");

            const qs = new URLSearchParams();

            //  reservas / cancelaciones / ambas
            if (fTipo === "reservas") {
                qs.set("resCancelada", "false");
            } else if (fTipo === "cancelaciones") {
                qs.set("resCancelada", "true");
            }

            if (fFechaDesde) qs.set("fechaDesde", fFechaDesde);
            if (fFechaHasta) qs.set("fechaHasta", fFechaHasta);

            // múltiples espacios
            fEspaciosIds.forEach((id) => {
                qs.append("espaciosIds", id);
            });

            const url = `${RESERVAS_API}/listar/filtro${
                qs.toString() ? `?${qs.toString()}` : ""
            }`;

            const res = await fetch(url, { credentials: "include" });

            if (!res.ok) {
                const msg = await res.text();
                console.error(msg);
                setError("No se pudo cargar el listado de reservas.");
                setErrorDetail(msg);
                return;
            }
            const raw: unknown = await res.json();
            if (!isApiReservaArray(raw)) {
                console.error("Formato de respuesta inválido (reservas).", raw);
                setError("No se pudo cargar el listado de reservas.");
                setErrorDetail("Formato de respuesta inválido (reservas).");
                return;
            }

            const mapped = raw.map(mapApiToReserva);
            setReservas(mapped);
            setPagina(1);
        } catch (err) {
            console.error(err);
            setError("No se pudo cargar el listado de reservas.");
            setErrorDetail(err instanceof Error ? err.message : String(err));
        } finally {
            setLoading(false);
        }
    };

    // Reporte de Reserva Espacios
    const handleReporteReservas = async () => {
        try {
            const qsStr = buildReservasQueryString();
            const url = `${REPORTES_API}/reservas/xlsx${qsStr ? `?${qsStr}` : ""}`;

            const res = await fetch(url, {
                ...commonOpts,
                method: "GET",
            });

            if (!res.ok) {
                console.error("Error al generar reporte de reservas de espacios");
                return;
            }

            const blob = await res.blob();

            const { URL: UrlCtor } = window;
            const href = UrlCtor.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = href;
            link.download = "reporte_reservas_espacios.xlsx";
            document.body.appendChild(link);
            link.click();
            link.remove();

            UrlCtor.revokeObjectURL(href);
        } catch (e) {
            console.error(e);
        }
    };

    // cargar sin filtros al entrar
    useEffect(() => {
        void fetchReservas();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const totalReservas = reservas.length;
    const totalCanceladas = useMemo(
        () => reservas.filter((r) => r.resCancelada).length,
        [reservas]
    );
    const totalActivas = totalReservas - totalCanceladas;

    const totalPaginas = Math.max(1, Math.ceil(totalReservas / porPagina));
    const pageSlice = useMemo(
        () =>
            reservas.slice(
                (pagina - 1) * porPagina,
                (pagina - 1) * porPagina + porPagina
            ),
        [reservas, pagina]
    );

    const columnCount = esAdminLike ? 11 : 10; // saco la columna ID usuario si no es admin

    const handleChangeEspacios = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const values = Array.from(e.target.selectedOptions, (opt) => opt.value);
        setFEspaciosIds(values);
    };

    const handleLimpiarFiltros = () => {
        setFFechaDesde("");
        setFFechaHasta("");
        setFTipo("todas");
        setFEspaciosIds([]);
    };

    const abrirModalAbono = (reserva: Reserva) => {
        if (
            reserva.resCancelada ||
            reserva.saldoPendiente === null ||
            reserva.saldoPendiente <= 0
        ) {
            return;
        }
        setAbonoError("");
        setAbonoMonto(
            reserva.saldoPendiente !== null ? String(reserva.saldoPendiente) : ""
        );
        setAbonoReserva(reserva);
    };

    const abrirModalCancelar = (reserva: Reserva) => {
        if (reserva.resCancelada) return;
        setCancelError("");
        setCancelReserva(reserva);
    };

    const abrirModalActivar = (reserva: Reserva) => {
        // activar si está cancelada
        if (!reserva.resCancelada) return;
        setActivarError("");
        setActivarReserva(reserva);
    };

    const cerrarModalAbono = () => {
        if (loading) return;
        setAbonoReserva(null);
        setAbonoMonto("");
        setAbonoError("");
    };

    const cerrarModalCancelar = () => {
        if (loading) return;
        setCancelError("");
        setCancelReserva(null);
    };

    const cerrarModalActivar = () => {
        if (loading) return;
        setActivarError("");
        setActivarReserva(null);
    };

    const confirmarAbono = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!abonoReserva) return;

        const normalizado = abonoMonto.replace(",", ".").trim();
        const monto = Number(normalizado);

        if (!Number.isFinite(monto) || monto <= 0) {
            setAbonoError("El importe a abonar debe ser un número mayor a 0.");
            return;
        }

        if (
            abonoReserva.saldoPendiente !== null &&
            monto > abonoReserva.saldoPendiente
        ) {
            setAbonoError(
                `El importe no puede superar el saldo pendiente (${abonoReserva.saldoPendiente}).`
            );
            return;
        }

        try {
            setLoading(true);
            setError("");
            setErrorDetail("");
            setAbonoError("");

            const res = await fetch(`${RESERVAS_API}/abonar/${abonoReserva.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify({ imp_pagado: monto }),
            });

            if (!res.ok) {
                const msg = await res.text();
                console.error(msg);
                setError("No se pudo abonar la reserva.");
                setErrorDetail(msg);
                setAbonoError(
                    "No se pudo abonar la reserva. Revisá el detalle de error arriba."
                );
                return;
            }

            await fetchReservas();
            cerrarModalAbono();
        } catch (err) {
            console.error(err);
            setError("No se pudo abonar la reserva.");
            setErrorDetail(err instanceof Error ? err.message : String(err));
            setAbonoError(
                "No se pudo abonar la reserva. Revisá el detalle de error arriba."
            );
        } finally {
            setLoading(false);
        }
    };

    const confirmarCancelacion = async () => {
        if (!cancelReserva) return;
        try {
            setLoading(true);
            setError("");
            setErrorDetail("");
            setCancelError("");

            const res = await fetch(
                `${RESERVAS_API}/eliminar/${cancelReserva.id}`,
                {
                    method: "DELETE",
                    credentials: "include",
                }
            );

            if (!res.ok) {
                const msg = await res.text();
                console.error(msg);
                setError("No se pudo cancelar la reserva.");
                setErrorDetail(msg);
                setCancelError(
                    "No se pudo cancelar la reserva. Revisá el detalle de error arriba."
                );
                return;
            }

            await fetchReservas();
            cerrarModalCancelar();
        } catch (err) {
            console.error(err);
            setError("No se pudo cancelar la reserva.");
            setErrorDetail(err instanceof Error ? err.message : String(err));
            setCancelError(
                "No se pudo cancelar la reserva. Revisá el detalle de error arriba."
            );
        } finally {
            setLoading(false);
        }
    };
        //activar reserva / solo admins
    const confirmarActivacion = async () => {
        if (!activarReserva) return;
        try {
            setLoading(true);
            setError("");
            setErrorDetail("");
            setActivarError("");

            const res = await fetch(
                `${RESERVAS_API}/activar/${activarReserva.id}`,
                {
                    method: "PATCH",
                    credentials: "include",
                }
            );

            if (!res.ok) {
                const msg = await res.text();
                console.error(msg);
                setError("No se pudo activar la reserva.");
                setErrorDetail(msg);
                setActivarError(
                    "No se pudo activar la reserva. Revisá el detalle de error arriba."
                );
                return;
            }

            await fetchReservas();
            cerrarModalActivar();
        } catch (err) {
            console.error(err);
            setError("No se pudo activar la reserva.");
            setErrorDetail(err instanceof Error ? err.message : String(err));
            setActivarError(
                "No se pudo activar la reserva. Revisá el detalle de error arriba."
            );
        } finally {
            setLoading(false);
        }
    };

    if (userLoading) {
        return <div className={styles.card}>Cargando reservas...</div>;
    }

    return (
        <>
        <Navbar/>
        <motion.div className={styles.card}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
            {/* Título y Boton Volver */}
            <div className={styles.titleWrap}>
                <button
                    className={styles.backBtn}
                    onClick={() => navigate("/spaces/menu")}
                    aria-label="Volver al menú de espacios"
                    title="Volver"
                >
                    ‹
                </button>
                <h1 className={styles.title}>Listado de Reservas de Espacios</h1>
            </div>

            {/* Mensaje de error */}
            {error && (
                <div className={styles.errorBar}>
                    <div>
                        <div>{error}</div>
                        {errorDetail && (
                            <div className={styles.errorDetail}>{errorDetail}</div>
                        )}
                    </div>
                    <div>
                        <button
                            className={styles.btnGhost}
                            onClick={() => {
                                setError("");
                                setErrorDetail("");
                            }}
                        >
                            Ocultar
                        </button>
                    </div>
                </div>

                {/* Mensaje de error */}
                {error && (
                    <div className={styles.errorBar}>
                        <div>
                            <div>{error}</div>
                            {errorDetail && (
                                <div className={styles.errorDetail}>{errorDetail}</div>
                            )}
                        </div>
                        <div>
                            <button
                                className={styles.btnGhost}
                                onClick={() => {
                                    setError("");
                                    setErrorDetail("");
                                }}
                            >
                                Ocultar
                            </button>
                        </div>
                    </div>
                )}

                {/* Filtros solo para admin/auxiliar */}
                {esAdminLike && (
                    <>
                        <div className={styles.filterBar}>
                            <label className={styles.filterLabel}>Fecha desde</label>
                            <input
                                type="date"
                                className={styles.input}
                                value={fFechaDesde}
                                onChange={(e) => setFFechaDesde(e.target.value)}
                            />

                            <label className={styles.filterLabel}>Fecha hasta</label>
                            <input
                                type="date"
                                className={styles.input}
                                value={fFechaHasta}
                                onChange={(e) => setFFechaHasta(e.target.value)}
                            />

                            <label className={styles.filterLabel}>Tipo</label>
                            <select
                                className={styles.select}
                                value={fTipo}
                                onChange={(e) => setFTipo(e.target.value as FiltroTipo)}
                            >
                                <option value="todas">Reservas y cancelaciones</option>
                                <option value="reservas">Solo reservas</option>
                                <option value="cancelaciones">Solo canceladas</option>
                            </select>

                            <label className={styles.filterLabel}>Espacios</label>
                            <select
                                multiple
                                className={styles.select}
                                value={fEspaciosIds}
                                onChange={handleChangeEspacios}
                                style={{minWidth: 160, minHeight: 70}}
                            >
                                {espacios.map((e) => (
                                    <option key={e.id} value={String(e.id)}>
                                        {e.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Fila de acciones de filtros */}
                        <div className={styles.filterActions}>
                            <button
                                className={styles.btnPrimary}
                                onClick={() => void fetchReservas()}
                                disabled={loading}
                            >
                                {loading ? "Buscando..." : "Aplicar filtros"}
                            </button>

                            <button
                                className={styles.btnGhost}
                                type="button"
                                onClick={handleLimpiarFiltros}
                            >
                                Limpiar
                            </button>
                        </div>

                        {/* Reporte de Reservas*/}


                        {/* Errores de espacios */}
                        {errorEspacios && (
                            <div className={styles.errorBar}>
                                <div>{errorEspacios}</div>
                            </div>
                        )}
                    </>
                )}

                {/* Resumen */}
                <div style={{marginBottom: 8, fontSize: 13, color: "#ccc"}}>
                    <strong>Total registros:</strong> {totalReservas} —{" "}
                    <strong>Activas:</strong> {totalActivas} —{" "}
                    <strong>Canceladas:</strong> {totalCanceladas}
                </div>

                {/* Tabla */}
                <table className={styles.table}>
                    <thead>
                    <tr>
                        <th>Fecha</th>
                        <th>Hora</th>
                        <th>Espacio</th>
                        {esAdminLike && <th>ID Usu</th>}
                        <th>Duración (h)</th>
                        <th>Cant. pers</th>
                        <th>Imp. pagado</th>
                        <th>Imp. total</th>
                        <th>Saldo Pend</th>
                        <th>Estado Reserva</th>
                        <th>Cancelar</th>
                    </tr>
                    </thead>
                    <tbody>
                    {pageSlice.map((r) => {
                        const nombreEspacio =
                            r.espacioNombre ||
                            (r.espacioId != null
                                ? espaciosIndex.get(r.espacioId) ?? "-"
                                : "-");

                        const usuarioDisplay =
                            r.usuarioId != null ? `#${r.usuarioId}` : "-";

                        let estadoTexto: string;
                        let estadoClass: string;

                        if (r.resCancelada) {
                            estadoTexto = "Cancelada";
                            estadoClass = styles.estadoCancelado;
                        } else if (r.saldoPendiente !== null && r.saldoPendiente <= 0) {
                            estadoTexto = "Reservado";
                            estadoClass = styles.estadoReservado;
                        } else {
                            estadoTexto = "Pendiente";
                            estadoClass = styles.estadoPendiente;
                        }

                        return (
                            <tr key={r.id}>
                                <td>{r.fecha || "-"}</td>
                                <td>{r.hora || "-"}</td>
                                <td>{nombreEspacio}</td>
                                {esAdminLike && <td>{usuarioDisplay}</td>}
                                <td>{r.duracion}</td>
                                <td>{r.cantidadPersonas}</td>
                                <td>{r.impPagado ?? "-"}</td>
                                <td>{r.impAPagar ?? "-"}</td>
                                <td>{r.saldoPendiente ?? "-"}</td>
                                <td className={styles.estadoCell}>
                                    <div className={styles.estadoWrap}>
                                        <span className={estadoClass}>{estadoTexto}</span>

                                        {esAdminLike &&
                                            !r.resCancelada &&
                                            r.saldoPendiente !== null &&
                                            r.saldoPendiente > 0 && (
                                                <button
                                                    type="button"
                                                    className={styles.btnAbonar}
                                                    onClick={() => abrirModalAbono(r)}
                                                    disabled={loading}
                                                >
                                                    Abonar
                                                </button>
                                            )}
                                    </div>
                                </td>

                                <td className={styles.accionesCell}>
                                    {!r.resCancelada ? (
                                        <button
                                            type="button"
                                            className={styles.btnCancelarReserva}
                                            onClick={() => abrirModalCancelar(r)}
                                            disabled={loading}
                                        >
                                            Cancelar
                                        </button>
                                    ) : esAdminLike ? (
                                        <button
                                            type="button"
                                            className={styles.btnActivarReserva}
                                            onClick={() => abrirModalActivar(r)}
                                            disabled={loading}
                                        >
                                            Activar
                                        </button>
                                    ) : (
                                        <span style={{fontSize: 12, color: "#777"}}>—</span>
                                    )}
                                </td>
                            </tr>
                        );
                    })}

                    {pageSlice.length === 0 && (
                        <tr>
                            <td colSpan={columnCount} className={styles.noData}>
                                Sin resultados
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>

                {/* Boton Reporte de Reservas */}
                {esAdminLike && (
                <div className={styles.reporte}>
                    <button
                        onClick={handleReporteReservas}
                        className={styles.reportBtn}
                        disabled={loading}
                    >
                        Descargar reporte
                        <img src="/download.svg"/>
                    </button>
                </div>
                )}

                {/* Paginación */}
                <div className={styles.pagination}>
                    <button
                        className={styles.pageBtn}
                        disabled={pagina === 1}
                        onClick={() => setPagina((p) => Math.max(1, p - 1))}
                    >
                        Anterior
                    </button>
                    <span className={styles.pageInfo}>
          Página {pagina} de {totalPaginas}
        </span>
                    <button
                        className={styles.pageBtn}
                        disabled={pagina === totalPaginas}
                        onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))}
                    >
                        Siguiente
                    </button>
                </div>

                {/* Abono Reserva */}
                {abonoReserva && (
                    <div className={styles.overlay}>
                        <div className={styles.modal}>
                            <h2 className={styles.modalTitle}>
                                Abonar reserva #{abonoReserva?.id}
                            </h2>

                            <p className={styles.modalText}>
                                <strong>Espacio:</strong> {espacioNombreModal} —{" "}
                                <strong>Fecha:</strong> {abonoReserva?.fecha || "-"} —{" "}
                                <strong>Hora:</strong> {abonoReserva?.hora || "-"}
                            </p>

                            <form onSubmit={confirmarAbono}>
                                <div className={styles.formGrid}>
                                    <div className={styles.field}>
                                        <span className={styles.label}>Importe total</span>
                                        <span>{abonoReserva?.impAPagar ?? "-"}</span>
                                    </div>
                                    <div className={styles.field}>
                                        <span className={styles.label}>Pagado hasta ahora</span>
                                        <span>{abonoReserva?.impPagado ?? 0}</span>
                                    </div>
                                    <div className={`${styles.field} ${styles.colSpan2}`}>
                                        <span className={styles.label}>Saldo pendiente</span>
                                        <span>{abonoReserva?.saldoPendiente ?? 0}</span>
                                    </div>

                                    <div className={`${styles.field} ${styles.colSpan2}`}>
                                        <label className={styles.label} htmlFor="abonoMonto">
                                            Monto a abonar
                                        </label>
                                        <input
                                            id="abonoMonto"
                                            type="number"
                                            min={0}
                                            step="0.01"
                                            className={styles.input}
                                            value={abonoMonto}
                                            onChange={(e) => setAbonoMonto(e.target.value)}
                                        />
                                        {abonoError && (
                                            <span className={styles.errorDetail}>{abonoError}</span>
                                        )}
                                    </div>
                                </div>

                                <div
                                    className={`${styles.modalActions} ${styles.modalActionsCenter}`}
                                >
                                    <button
                                        type="button"
                                        className={styles.btnGhost}
                                        onClick={cerrarModalAbono}
                                        disabled={loading}
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        className={styles.btnPrimary}
                                        disabled={loading}
                                    >
                                        {loading ? "Abonando..." : "Confirmar abono"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Cancelar Reserva */}
                {cancelReserva && (
                    <div className={styles.overlay}>
                        <div className={styles.modal}>
                            <h2 className={styles.modalTitle}>
                                Cancelar reserva #{cancelReserva?.id}
                            </h2>

                            <p className={styles.modalText}>
                                <strong>Espacio:</strong> {espacioNombreModalCancel} —{" "}
                                <strong>Fecha:</strong> {cancelReserva?.fecha || "-"} —{" "}
                                <strong>Hora:</strong> {cancelReserva?.hora || "-"}
                            </p>

                            <p className={styles.modalText}>
                                ¿Confirmás la cancelación de esta reserva? El espacio quedará
                                liberado.
                            </p>

                            {cancelError && (
                                <div className={styles.errorDetail}>{cancelError}</div>
                            )}

                            <div
                                className={`${styles.modalActions} ${styles.modalActionsCenter}`}
                            >
                                <button
                                    type="button"
                                    className={styles.btnGhost}
                                    onClick={cerrarModalCancelar}
                                    disabled={loading}
                                >
                                    Volver
                                </button>
                                <button
                                    type="button"
                                    className={styles.btnDanger}
                                    onClick={confirmarCancelacion}
                                    disabled={loading}
                                >
                                    {loading ? "Cancelando..." : "Confirmar cancelación"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Activar Reserva (solo admin) */}
                {activarReserva && (
                    <div className={styles.overlay}>
                        <div className={styles.modal}>
                            <h2 className={styles.modalTitle}>
                                Activar reserva #{activarReserva.id}
                            </h2>

                            <p className={styles.modalText}>
                                <strong>Espacio:</strong> {espacioNombreModalActivar} —{" "}
                                <strong>Fecha:</strong> {activarReserva.fecha || "-"} —{" "}
                                <strong>Hora:</strong> {activarReserva.hora || "-"}
                            </p>

                            <p className={styles.modalText}>
                                ¿Confirmás la activación de esta reserva? Volverá a quedar activa.
                            </p>

                            {activarError && (
                                <div className={styles.errorDetail}>{activarError}</div>
                            )}

                            <div
                                className={`${styles.modalActions} ${styles.modalActionsCenter}`}
                            >
                                <button
                                    type="button"
                                    className={styles.btnGhost}
                                    onClick={cerrarModalActivar}
                                    disabled={loading}
                                >
                                    Volver
                                </button>
                                <button
                                    type="button"
                                    className={styles.btnPrimary}
                                    onClick={confirmarActivacion}
                                    disabled={loading}
                                >
                                    {loading ? "Activando..." : "Confirmar activación"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </motion.div>
        </>
    );
}