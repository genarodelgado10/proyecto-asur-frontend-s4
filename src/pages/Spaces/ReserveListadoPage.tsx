import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./EspaciosListadoPage.module.css";

import {
    ESPACIOS_API,
    isApiEspacioArray,
    mapApiToEspacio,
    type Espacio,
} from "./espaciosShared";

const API_BASE = "http://localhost:8080";
const RESERVAS_API = `${API_BASE}/reservaespacios`;

/* Tipos para reservas  */

type FiltroTipo = "todas" | "reservas" | "cancelaciones";

type ApiReserva = {
    id: number;
    duracion: number;

    fechaReserva: string;
    horaReserva: string;

    cantidadPersonas: number;

    impPagado: number | string;
    impAPagar: number | string;
    saldoPend: number | string;

    resCancelada: boolean;

    idEspacio: number;
    nombreEspacio?: string;
    idUsuario: number;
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
    const fecha = r.fechaReserva ?? "";
    const hora = r.horaReserva ?? "";

    const impPagado = parseMonto(r.impPagado);
    const impAPagar = parseMonto(r.impAPagar);
    let saldo = parseMonto(r.saldoPend);

    if (saldo === null && impAPagar !== null && impPagado !== null) {
        saldo = impAPagar - impPagado;
    }

    return {
        id: r.id,
        fecha,
        hora,
        espacioId: r.idEspacio ?? null,
        espacioNombre: r.nombreEspacio ?? "",
        usuarioId: r.idUsuario ?? null,
        duracion: r.duracion ?? 0,
        cantidadPersonas: r.cantidadPersonas ?? 0,
        impPagado,
        impAPagar,
        saldoPendiente: saldo,
        resCancelada: Boolean(r.resCancelada),
    };
}

/* Página principal  */

export default function ReservasListadoPage() {
    const navigate = useNavigate();

    // datos
    const [reservas, setReservas] = useState<Reserva[]>([]);
    const [error, setError] = useState("");
    const [errorDetail, setErrorDetail] = useState("");

    // abonar monto reserva
    const [abonoReserva, setAbonoReserva] = useState<Reserva | null>(null);
    const [abonoMonto, setAbonoMonto] = useState<string>("");
    const [abonoError, setAbonoError] = useState<string>("");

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
    const porPagina = 10;

    const [loading, setLoading] = useState(false);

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

    /* Carga de espacios para el filtro */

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
        void fetchEspaciosFiltro();
    }, []);

    /* Carga de reservas  */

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

    // cargar sin filtros al entrar
    useEffect(() => {
        void fetchReservas();
        //eslint-disable-next-line react-hooks/exhaustive-deps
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

    const handleChangeEspacios = (
        e: React.ChangeEvent<HTMLSelectElement>
    ) => {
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

    const cerrarModalAbono = () => {
        if (loading) return; // opcional, para no cerrar mientras manda
        setAbonoReserva(null);
        setAbonoMonto("");
        setAbonoError("");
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

            await fetchReservas(); // refresca tabla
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

    return (
        <div className={styles.card}>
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
                <h1 className={styles.title}>Reporte de reservas / cancelaciones</h1>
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

            {/* Filtros */}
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
            {/* <- acá cierra filterBar, SIN botones adentro */}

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

            {/* Errores de espacios */}
            {errorEspacios && (
                <div className={styles.errorBar}>
                    <div>{errorEspacios}</div>
                </div>
            )}

            {/* Resumen */}
            <div style={{ marginBottom: 8, fontSize: 13, color: "#ccc" }}>
                <strong>Total registros:</strong> {totalReservas} —{" "}
                <strong>Activas:</strong> {totalActivas} —{" "}
                <strong>Canceladas:</strong> {totalCanceladas}
            </div>

            {/* Tabla */}
            <table className={styles.table}>
                <thead>
                <tr>
                    <th>Fecha act</th>
                    <th>Hora</th>
                    <th>Espacio</th>
                    <th>ID Usu</th>
                    <th>Duración (h)</th>
                    <th>Cant. pers</th>
                    <th>Imp. pagado</th>
                    <th>Imp. total</th>
                    <th>Saldo Pend</th>
                    <th>Estado</th>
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
                            <td>{usuarioDisplay}</td>
                            <td>{r.duracion}</td>
                            <td>{r.cantidadPersonas}</td>
                            <td>{r.impPagado ?? "-"}</td>
                            <td>{r.impAPagar ?? "-"}</td>
                            <td>{r.saldoPendiente ?? "-"}</td>
                            <td className={styles.estadoCell}>
                                <div className={styles.estadoWrap}>
                                    <span className={estadoClass}>{estadoTexto}</span>

                                    {!r.resCancelada &&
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
                        </tr>
                    );
                })}

                {pageSlice.length === 0 && (
                    <tr>
                        <td colSpan={10} className={styles.noData}>
                            Sin resultados
                        </td>
                    </tr>
                )}
                </tbody>
            </table>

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
                            Abonar reserva #{abonoReserva.id}
                        </h2>

                        <p className={styles.modalText}>
                            <strong>Espacio:</strong> {espacioNombreModal}{" "}
                            — <strong>Fecha:</strong> {abonoReserva.fecha || "-"} —{" "}
                            <strong>Hora:</strong> {abonoReserva.hora || "-"}
                        </p>

                        <form onSubmit={confirmarAbono}>
                            <div className={styles.formGrid}>
                                <div className={styles.field}>
                                    <span className={styles.label}>Importe total</span>
                                    <span>{abonoReserva.impAPagar ?? "-"}</span>
                                </div>
                                <div className={styles.field}>
                        <span className={styles.label}>
                            Pagado hasta ahora
                        </span>
                                    <span>{abonoReserva.impPagado ?? 0}</span>
                                </div>
                                <div className={`${styles.field} ${styles.colSpan2}`}>
                                    <span className={styles.label}>Saldo pendiente</span>
                                    <span>{abonoReserva.saldoPendiente ?? 0}</span>
                                </div>

                                <div className={`${styles.field} ${styles.colSpan2}`}>
                                    <label
                                        className={styles.label}
                                        htmlFor="abonoMonto"
                                    >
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
                                        <span className={styles.errorDetail}>
                                {abonoError}
                            </span>
                                    )}
                                </div>
                            </div>

                            <div className={`${styles.modalActions} ${styles.modalActionsCenter}`}>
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
        </div>
    );
}