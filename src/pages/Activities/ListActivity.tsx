import { useEffect, useState } from "react";
import Navbar from '@/components/Navbar';
import styles from "./ListActivity.module.css"; 

const BASE_URL = import.meta.env.VITE_API_BASE;
const API_ACT = `${BASE_URL}/actividades`;
const API_TIPO = `${BASE_URL}/tipoactividad`;
const API_ESPACIO = `${BASE_URL}/espacios`;

type Actividad = {
    id: number;
    nombre: string;
    descripcion: string;
    objetivo: string;
    fechaActividad: string; // YYYY-MM-DD
    horaActividad: string;  // HH:MM:SS
    duracion: number;
    inscripcion: boolean;
    costo: number;
    fechaInscripcion: string;
    formaPago: string;
    observaciones: string;
    estado: boolean;
    tipoActividad: number; 
    idEspacio: number;
    idUsuario: number;
};

type TipoActividad = { id: number; nombre: string }; 
type Espacio = { id: number; nombre: string };

export default function ActividadesListadoPage() {
    const [actividades, setActividades] = useState<Actividad[]>([]);
    const [tipos, setTipos] = useState<TipoActividad[]>([]);
    const [espacios, setEspacios] = useState<Espacio[]>([]);

    const [error, setError] = useState("");
    const [errorDetail, setErrorDetail] = useState("");
    
    // Paginación
    const [pagina, setPagina] = useState(1);
    const [pageSize] = useState(5);

    // Modal Edición
    const [actividadSeleccionada, setActividadSeleccionada] = useState<Actividad | null>(null);
    const [mostrarModalEditar, setMostrarModalEditar] = useState(false);
    const [cargandoToggleId, setCargandoToggleId] = useState<number | null>(null);
    const [editarError, setEditarError] = useState("");

    // Modal Detalles
    const [mostrarModalDetalle, setMostrarModalDetalle] = useState(false);
    const abrirModalDetalle = (act: Actividad) => {setActividadSeleccionada(act); setMostrarModalDetalle(true);};
    const cerrarModalDetalle = () => {setMostrarModalDetalle(false);setActividadSeleccionada(null);};


    const [formDescripcion, setFormDescripcion] = useState("");
    const [formObjetivo, setFormObjetivo] = useState("");
    const [formFechaAct, setFormFechaAct] = useState("");
    const [formHoraAct, setFormHoraAct] = useState("");
    const [formDuracion, setFormDuracion] = useState(0);
    const [formInscripcion, setFormInscripcion] = useState(false);
    const [formFechaApertura, setFormFechaApertura] = useState("");
    const [formCosto, setFormCosto] = useState(0);
    const [formTipoPago, setFormTipoPago] = useState("");
    const [formObservaciones, setFormObservaciones] = useState("");
    const [formIdTipo, setFormIdTipo] = useState(tipos[0]?.id ?? "");
    const [formIdEspacio, setFormIdEspacio] = useState(tipos[0]?.id ?? "");


    const fetchCatalogos = async () => {
        try {
            const [resTipos, resEspacios] = await Promise.all([
                fetch(`${API_TIPO}/listar`, { credentials: "include" }),
                fetch(`${API_ESPACIO}/listar/filtro`, { credentials: "include" })
            ]);
            
            if (resTipos.ok) {
                const dataT = await resTipos.json();
                setTipos(dataT);
            }
            if (resEspacios.ok) {
                const dataE = await resEspacios.json();
                setEspacios(dataE);
            }
        } catch (e) {
            console.error("Error cargando tipo de actividad/espacios", e);
        }
    };

    const fetchActividades = async () => {
        try {
            const res = await fetch(`${API_ACT}/listar/filtro`, { credentials: "include" });

        if (!res.ok) throw new Error(await res.text());

        const data = await res.json();

        if (Array.isArray(data)) {
            setActividades(data);

        } else {
            setActividades([]);
        }

        setError("");
        } catch (e: any) {
            setError("No se pudo cargar el listado de actividades.");
            setErrorDetail(typeof e?.message === "string" ? e.message : "");
        }
    };

    useEffect(() => {  fetchCatalogos();}, []);
    useEffect(() => { fetchActividades();}, [pagina]);

    const getNombreTipo = (id: number) => tipos.find(t => t.id === id)?.nombre || `ID: ${id}`;
    const getNombreEspacio = (id: number) => espacios.find(e => e.id === id)?.nombre || `ID: ${id}`;

    
    const totalPaginas = Math.max(1, Math.ceil(actividades.length / pageSize));
    const actividadesPagina = (() => {
    const start = (pagina - 1) * pageSize;
    return actividades.slice(start, start + pageSize);
    })();


    const handleToggleEstado = async (act: Actividad) => {
        const targetState = !act.estado;
        try {
            setCargandoToggleId(act.id);
            setActividades(prev => prev.map(x => (x.id === act.id ? { ...x, estado: targetState } : x)));
            
            const url = targetState 
                ? `${API_ACT}/activar/${act.id}` 
                : `${API_ACT}/eliminar/${act.id}`;
            
            const method = targetState ? "PATCH" : "DELETE";
            
            const res = await fetch(url, { method, credentials: "include" });
            if (!res.ok) {
                throw new Error(await res.text() || "Error al actualizar estado");
            }
            await fetchActividades();
        } catch (e: any) {
            setError("Error al cambiar estado.");
            setActividades(prev => prev.map(x => (x.id === act.id ? { ...x, estado: act.estado } : x)));
        } finally {
            setCargandoToggleId(null);
        }
    };

    const abrirModalEdicion = (act: Actividad) => {
        setActividadSeleccionada(act);
        setFormDescripcion(act.descripcion);
        setFormObjetivo(act.objetivo);
        setFormFechaAct(act.fechaActividad ? act.fechaActividad.substring(0, 10) : "");
        setFormHoraAct(act.horaActividad);
        setFormDuracion(act.duracion);
        setFormInscripcion(act.inscripcion);
        setFormFechaApertura(act.fechaInscripcion ? act.fechaInscripcion.substring(0, 10) : "");
        setFormCosto(act.costo);
        setFormTipoPago(act.formaPago);
        setFormObservaciones(act.observaciones);
        setFormIdTipo(act.tipoActividad);
        setFormIdEspacio(act.idEspacio);
        setEditarError("");
        setMostrarModalEditar(true);
    };

    const handleGuardarCambios = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actividadSeleccionada) return;

    const payload = {
        nombre: actividadSeleccionada.nombre,
        descripcion: formDescripcion,
        objetivo: formObjetivo,
        
        fec_actividad: formFechaAct, 
        horaActividad: formHoraAct,
        
        duracion: formDuracion,
        inscripcion: formInscripcion,
        
        fecha_apertura: formInscripcion ? formFechaApertura : null, 
        
        costo: formCosto,
        
        tipo_pago: formTipoPago,
        observaciones: formObservaciones, 
        
        tipoActividad: Number(formIdTipo),
        espacio: Number(formIdEspacio)
    };

    try {
        const res = await fetch(`${API_ACT}/actualizar/${actividadSeleccionada.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(payload)
        });

        if (!res.ok) throw new Error(await res.text() || "Error al modificar");
        
        setMostrarModalEditar(false);
        await fetchActividades(); 
    } catch (e: any) {
        setEditarError(e.message || "No se pudo guardar la actividad.");
    }
};

    const cerrarModal = () => {
        setMostrarModalEditar(false);
        setActividadSeleccionada(null);
    };

    return (
        <>
            <Navbar />
            <div className={styles.body}>
                <div className={styles.card}>
                    <h1 className={styles.title}>Gestión de Actividades</h1>

                    {error && (
                        <div className={styles.errorBar}>
                            <div>
                                <div>{error}</div>
                                {errorDetail && <div className={styles.errorDetail}>{errorDetail}</div>}
                            </div>
                            <button className={styles.btnGhost} onClick={fetchActividades}>Reintentar</button>
                        </div>
                    )}

                    {!error && (
                        <>
                            {/* TABLA */}
                            <div className={styles.tableWrapper}>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Actividad</th> 
                                        <th>Tipo</th>
                                        <th>Lugar</th>
                                        <th>Fecha</th>
                                        <th>Hora</th>
                                        <th>Costo</th>
                                        <th className={styles.thAcciones}>Detalles</th>                                        
                                        <th className={styles.thAcciones}>Acciones</th>
                                        <th className={styles.thAcciones}>Estado</th> 
                                    </tr>
                                </thead>
                                <tbody>
                                    {actividadesPagina.map((act) => (
                                        <tr key={act.id}>
                                            <td>
                                                <div className={styles.activityMainText}>{act.nombre}</div>
                                                <div className={styles.activityDetailText}>{act.descripcion}</div>
                                            </td>
                                            <td>{getNombreTipo(act.tipoActividad)}</td>
                                            <td>{getNombreEspacio(act.idEspacio)}</td>
                                            <td>{act.fechaActividad}</td>
                                            <td>{act.horaActividad}</td>
                                            <td>${act.costo}</td>
                                            
                                            <td className={styles.actions}>
                                                <button className={styles.btnPrimary} onClick={() => abrirModalDetalle(act)}>
                                                    +info
                                                </button>
                                            </td>

                                            <td className={styles.actions}>
                                                <button className={styles.btnPrimary} onClick={() => abrirModalEdicion(act)}>
                                                    Editar
                                                </button>
                                            </td>
                                            
                                            <td className={styles.actions}>
                                                <label className={styles.switch}>
                                                    <input
                                                        type="checkbox"
                                                        checked={act.estado}
                                                        disabled={cargandoToggleId === act.id}
                                                        onChange={() => handleToggleEstado(act)}
                                                    />
                                                    <span className={styles.slider} />
                                                </label>
                                            </td>
                                        </tr>
                                    ))}
                                    {actividadesPagina.length === 0 && (
                                        <tr><td colSpan={8} className={styles.noData}>Sin actividades registradas</td></tr>
                                    )}
                                </tbody>
                            </table>
                            </div>

                            {/* PAGINACIÓN */}
                            <div className={styles.pagination}>
                                <button
                                    className={styles.pageBtn}
                                    onClick={() => setPagina(p => Math.max(p - 1, 1))}
                                    disabled={pagina === 1}
                                >
                                    Anterior
                                </button>

                                <span className={styles.pageInfo}>
                                    Página {pagina} de {totalPaginas}
                                </span>

                                <button
                                    className={styles.pageBtn}
                                    onClick={() => setPagina(p => Math.min(p + 1, totalPaginas))}
                                    disabled={pagina === totalPaginas}
                                >
                                    Siguiente
                                </button>
                            </div>

                        </>
                    )}
                </div>

                {/* MODAL DE EDICIÓN */}
                {mostrarModalEditar && actividadSeleccionada && (
                    <div className={styles.overlay}>
                        <div className={styles.modalWide}>
                            <div className={styles.modalHeader}>
                                <h3>Editar {actividadSeleccionada.nombre}</h3>
                                <button className={styles.btnIcon} onClick={cerrarModal}>×</button>
                            </div>

                            <form className={styles.modalBody} onSubmit={handleGuardarCambios}>
                                {/* Fila doble */}
                                <div className={styles.formRow}>
                                    <label className={styles.formFieldFlex1}>
                                        Tipo Actividad
                                        <select value={formIdTipo} onChange={e => setFormIdTipo(Number(e.target.value))}>
                                            {tipos.map(t => <option key={t.id} value={t.id}>{t.nombre}</option>)}
                                        </select>
                                    </label>
                                    <label className={styles.formFieldFlex1}>
                                        Espacio / Lugar
                                        <select value={formIdEspacio} onChange={e => setFormIdEspacio(Number(e.target.value))}>
                                            {espacios.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}
                                        </select>
                                    </label>
                                </div>

                                <label>
                                    Descripción
                                    <textarea value={formDescripcion} onChange={e => setFormDescripcion(e.target.value)} />
                                </label>
                                
                                <label>
                                    Objetivo
                                    <textarea value={formObjetivo} onChange={e => setFormObjetivo(e.target.value)} />
                                </label>

                                <div className={styles.formRow}>
                                    <label className={styles.formFieldFlex1}>
                                        Fecha Actividad
                                        <input type="date" value={formFechaAct} onChange={e => setFormFechaAct(e.target.value)} />
                                    </label>
                                    <label className={styles.formFieldFlex1}>
                                        Hora
                                        <input type="time" step="1" value={formHoraAct} onChange={e => setFormHoraAct(e.target.value)} />
                                    </label>
                                </div>

                                <div className={styles.formRow}>
                                    <label className={styles.formFieldFlex1}>
                                        Costo ($)
                                        <input type="number" value={formCosto} onChange={e => setFormCosto(Number(e.target.value))} />
                                    </label>
                                    <label className={styles.formFieldFlex1}>
                                        Duración (hs)
                                        <input type="number" value={formDuracion} onChange={e => setFormDuracion(Number(e.target.value))} />
                                    </label>
                                </div>

                                <div className={styles.formRow}>
                                    <label className={styles.formFieldFlex1}>
                                        Tipo Pago
                                        <select value={formTipoPago} onChange={e => setFormTipoPago(e.target.value)}>
                                            <option value="EFECTIVO">Efectivo</option>
                                            <option value="TRANSFER">Transferencia</option>
                                            <option value="DEBITO">Débito</option>
                                            <option value="CREDITO">Crédito</option>
                                        </select>
                                    </label>
                                    <label className={styles.checkboxRow}>
                                        <input type="checkbox" checked={formInscripcion} onChange={e => setFormInscripcion(e.target.checked)} />
                                        Requiere Inscripción
                                    </label>
                                </div>

                                {formInscripcion && (
                                    <label>
                                        Fecha Apertura Inscripción
                                        <input type="date" value={formFechaApertura} onChange={e => setFormFechaApertura(e.target.value)} />
                                    </label>
                                )}

                                <label>
                                    Observaciones
                                    <textarea value={formObservaciones} onChange={e => setFormObservaciones(e.target.value)} />
                                </label>

                                {editarError && (
                                    <div className={styles.errorBar}>
                                        <div className={styles.errorDetail}>{editarError}</div>
                                    </div>
                                )}

                                <div className={styles.modalActions}>
                                    <button type="button" className={styles.btnGhost} onClick={cerrarModal}>Cancelar</button>
                                    <button type="submit" className={styles.btnPrimary}>Guardar Cambios</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
                {/* MODAL DE DETALLES */}
                {mostrarModalDetalle && actividadSeleccionada && (
                    <div className={styles.overlay}>
                        <div className={styles.modalWide} > 
                            <div className={styles.modalHeader}>
                                <h3>Detalles de: {actividadSeleccionada.nombre}</h3>
                                <button className={styles.btnIcon} onClick={cerrarModalDetalle}>×</button>
                            </div>

                            {/* Aplicamos la cuadrícula de 2 columnas al modalBody */}
                            <div className={`${styles.modalBody} ${styles.gridContainer}`}>
                                
                                <div className={styles.detailItem}>
                                    <span className={styles.detailLabel}>Descripción</span>
                                    <div className={styles.detailValueContainer}>
                                        {actividadSeleccionada.descripcion || 'N/A'}
                                    </div>
                                </div>

                                <div className={styles.detailItem}>
                                    <span className={styles.detailLabel}>Objetivo</span>
                                    <div className={styles.detailValueContainer}>
                                        {actividadSeleccionada.objetivo || 'N/A'}
                                    </div>
                                </div>
                                
                                <div className={styles.detailItem}>
                                    <span className={styles.detailLabel}>Tipo de Actividad</span>
                                    <div className={styles.detailValueContainer}>
                                        {getNombreTipo(actividadSeleccionada.tipoActividad)}
                                    </div>
                                </div>

                                <div className={styles.detailItem}>
                                    <span className={styles.detailLabel}>Lugar (Espacio)</span>
                                    <div className={styles.detailValueContainer}>
                                        {getNombreEspacio(actividadSeleccionada.idEspacio)}
                                    </div>
                                </div>

                                <div className={styles.detailItem}>
                                    <span className={styles.detailLabel}>Costo</span>
                                    <div className={styles.detailValueContainer}>
                                        ${actividadSeleccionada.costo}
                                    </div>
                                </div>

                                <div className={styles.detailItem}>
                                    <span className={styles.detailLabel}>Forma de Pago</span>
                                    <div className={styles.detailValueContainer}>
                                        {actividadSeleccionada.formaPago}
                                    </div>
                                </div>

                                <div className={styles.detailItem}>
                                    <span className={styles.detailLabel}>Requiere Inscripción</span>
                                    <div className={styles.detailValueContainer}>
                                        {actividadSeleccionada.inscripcion ? 'Sí' : 'No'}
                                    </div>
                                </div>

                                {actividadSeleccionada.inscripcion && (
                                    <div className={styles.detailItem}>
                                        <span className={styles.detailLabel}>Fecha Apertura Inscripción</span>
                                        <div className={styles.detailValueContainer}>
                                            {actividadSeleccionada.fechaInscripcion}
                                        </div>
                                    </div>
                                )}

                                <div className={styles.detailItem}>
                                    <span className={styles.detailLabel}>Fecha</span>
                                    <div className={styles.detailValueContainer}>
                                        {actividadSeleccionada.fechaActividad}
                                    </div>
                                </div>

                                <div className={styles.detailItem}>
                                    <span className={styles.detailLabel}>Hora</span>
                                    <div className={styles.detailValueContainer}>
                                        {actividadSeleccionada.horaActividad}
                                    </div>
                                </div>
                                
                                <div className={styles.detailItem}>
                                    <span className={styles.detailLabel}>Duración</span>
                                    <div className={styles.detailValueContainer}>
                                        {actividadSeleccionada.duracion} horas
                                    </div>
                                </div>

                                <div className={styles.detailItem}>
                                    <span className={styles.detailLabel}>Estado</span>
                                    <div className={styles.detailValueContainer}>
                                        {actividadSeleccionada.estado ? 'Activa' : 'Inactiva'}
                                    </div>
                                </div>

                                <div className={`${styles.detailItem} ${styles.spanTwoColumns}`}>
                                    <span className={styles.detailLabel}>Observaciones</span>
                                    <div className={styles.detailValueContainer}>
                                        {actividadSeleccionada.observaciones || 'N/A'}
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}