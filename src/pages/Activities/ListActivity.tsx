import { useEffect, useState } from "react";
import Navbar from '@/components/Navbar';
import styles from "./ListActivity.module.css"; 
import type { Usuario } from "@/types/UsuarioResponse";
import { AnimatePresence, motion } from "framer-motion";
import { obtainUserAuth } from "@/api/authService";

const BASE_URL = import.meta.env.VITE_API_BASE;
const API_ACT = `${BASE_URL}/actividades`;
const API_TIPO = `${BASE_URL}/tipoactividad`;
const API_ESPACIO = `${BASE_URL}/espacios`;

type Actividad = {
    id: number;
    nombre: string;
    descripcion: string;
    objetivo: string;
    fecha: string; // YYYY-MM-DD
    hora: string;  // HH:MM:SS
    duracion: number;
    inscripcion: boolean;
    costo: number;
    fechaInscripcion: string;
    tipoPago: string;
    observaciones: string;
    estado: boolean;
    idTipoActividad: number; 
    idEspacio: number;
    idUsuario: number;
};

type TipoActividad = { id: number; tipo_act_nombre: string }; 
type Espacio = { id: number; nombre: string };

export default function ActividadesListadoPage() {
    const [actividades, setActividades] = useState<Actividad[]>([]);
    const [tipos, setTipos] = useState<TipoActividad[]>([]);
    const [espacios, setEspacios] = useState<Espacio[]>([]);

    const [error, setError] = useState("");
    const [errorDetail, setErrorDetail] = useState("");

    //Filtrado
    const [nombreFilter, setNombreFilter] = useState("");
    const [costoFilter, setCostoFilter] = useState("");
    const [estadoFilter, setEstadoFilter] = useState("");
    const [tipoActividadFilter, setTipoActividadFilter] = useState("");
    const [inscripcionFilter, setInscripcionFilter] = useState("");
    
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
    const [user, setUser] = useState<Usuario | null>(null);
    const [formObjetivo, setFormObjetivo] = useState("");
    const [formFechaAct, setFormFechaAct] = useState("");
    const [formHoraAct, setFormHoraAct] = useState("");
    const [formDuracion, setFormDuracion] = useState(0);
    const [formInscripcion, setFormInscripcion] = useState(false);
    const [formFechaApertura, setFormFechaApertura] = useState("");
    const [formCosto, setFormCosto] = useState(0);
    const [formTipoPago, setFormTipoPago] = useState<string>("SIN_PAGO");
    const [formObservaciones, setFormObservaciones] = useState("");
    const [formIdTipo, setFormIdTipo] = useState(tipos[0]?.id ?? "");
    const [formIdEspacio, setFormIdEspacio] = useState(espacios[0]?.id ?? "");

    const commonOpts: RequestInit = {
  credentials: "include",
  headers: {
    "Content-Type": "application/json",
  },
};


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
            console.error("Error cargando tipo de actividad o espacios", e);
        }
    };

    const fetchActividades = async () => {
        try {
            if (costoFilter !== "" && !isNaN(Number(costoFilter)) && Number(costoFilter) < 0) {
            setError("El costo no puede ser negativo.");
            setErrorDetail("");
            setActividades([]);
            return;
            }
            const res = await fetch(`${API_ACT}/listar/filtro?nomActividad=${nombreFilter}&costo=${costoFilter}&idTipoActividad=${tipoActividadFilter}&estado=${estadoFilter}&inscripcion=${inscripcionFilter}`, { credentials: "include" });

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
    
    useEffect(() => {
        const fetchUser = async () => {
              try {
                const usuario = await obtainUserAuth();
                setUser(usuario);
              } catch {
                setUser(null);
              }
            };
        
            fetchUser();},[])
    useEffect(() => {  fetchCatalogos();}, []);
    useEffect(() => { fetchActividades();}, [pagina, nombreFilter,costoFilter,tipoActividadFilter,estadoFilter,inscripcionFilter]);
    useEffect(() => {
    if (!actividadSeleccionada) return;

    setFormCosto(actividadSeleccionada.costo ?? 0);
    setFormTipoPago(actividadSeleccionada.tipoPago ?? "SIN_PAGO");
    setFormFechaAct(actividadSeleccionada.fecha);
    setFormHoraAct(actividadSeleccionada.hora);
    setFormDuracion(actividadSeleccionada.duracion);
    setFormInscripcion(actividadSeleccionada.inscripcion);
    setFormFechaApertura(actividadSeleccionada.fechaInscripcion ?? "");
    }, [actividadSeleccionada]);


    const getNombreTipo = (id: number) => tipos.find(t => t.id === id)?.tipo_act_nombre || `ID: ${id}`;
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
        setFormFechaAct(act.fecha ? act.fecha.substring(0, 10) : "");
        setFormHoraAct(act.hora);
        setFormDuracion(act.duracion);
        setFormInscripcion(act.inscripcion);
        setFormFechaApertura(act.fechaInscripcion ? act.fechaInscripcion.substring(0, 10) : "");
        setFormCosto(act.costo);
        setFormTipoPago(act.tipoPago);
        setFormObservaciones(act.observaciones);
        setFormIdTipo(act.idTipoActividad);
        setFormIdEspacio(act.idEspacio);
        setEditarError("");
        setMostrarModalEditar(true);
    };

const handleReporte = async () => {
    const res = await fetch(
        `${BASE_URL}/reportes/actividad/xlsx?nomActividad=${nombreFilter}&costo=${costoFilter}&idTipoActividad=${tipoActividadFilter}&estado=${estadoFilter}&inscripcion=${inscripcionFilter}`,
        {
            ...commonOpts,
            method: "GET",
        }
    );

    if (!res.ok) {
        console.error("Error al generar reporte");
        return;
    }

    const blob = await res.blob();

    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "reporte_actividades.xlsx";
    document.body.appendChild(a);

    a.click();

    a.remove();
    URL.revokeObjectURL(url);
};
const handleCostoChange = (value: string) => {
    const num = Number(value);
    setFormCosto(isNaN(num) ? 0 : num);

    if (value === "" || isNaN(num)) {
        setFormCosto(0);
        setFormTipoPago("SIN_PAGO");
        return;
    }
    if (formCosto === 0 && formTipoPago && formTipoPago !== "SIN_PAGO") {
    setEditarError("Si el costo es 0, solo puede seleccionar SIN_PAGO.");
    return;
    }
};
    const handleGuardarCambios = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actividadSeleccionada) return;
    if (!formFechaAct) {
        setEditarError("La fecha de la actividad es obligatoria.");
        return;
    }
    if (!formHoraAct) {
        setEditarError("La hora de la actividad es obligatoria.");
        return;
    }
    if (formDuracion <= 0) {
        setEditarError("La duración debe ser mayor a 0.");
        return;
    }
    if (formCosto < 0) {
        setEditarError("El costo no puede ser menor a 0.");
        return;
    }
    if (formCosto === 0 && formTipoPago && formTipoPago !== "SIN_PAGO") {
        setEditarError("Si el costo es 0, solo puede seleccionar -sin pago-.");
        return;
    }
    if (formCosto > 0 && (!formTipoPago || formTipoPago === "SIN_PAGO")) {
        setEditarError("Debe seleccionar un tipo de pago válido cuando el costo es mayor a 0.");
        return;
    }
    if (formInscripcion && !formFechaApertura) {
        setEditarError("Debe ingresar la fecha de apertura de inscripción.");
        return;
    }
    if (formInscripcion && formFechaApertura > formFechaAct) {
        setEditarError("La fecha de apertura no puede ser posterior a la fecha de la actividad.");
        return;
    }
    if (formCosto === 0) {
        setFormTipoPago("SIN_PAGO");
    }
    if (!formInscripcion) {
        setFormFechaApertura("");
    }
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
    const tienePermiso = () => {
        return user?.tipoUsuario === "ADMIN" || user?.tipoUsuario === "AUXILIAR_ADMINISTRATIVO";
    }

    const cerrarModal = () => {
        setMostrarModalEditar(false);
        setActividadSeleccionada(null);
    };

    return (
        <>
            <Navbar />
            <motion.div className={styles.body}
            initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
                <div className={styles.card}>
                    <h1 className={styles.title}>Gestión de Actividades</h1>
                    <div className={styles.filter}>
                        <div className={styles.filterItem}>
                            <p className={styles.p}>Nombre</p>
                                <input
                                value={nombreFilter}
                                type="text"
                                className={styles.input}
                                onChange={(e) => {
                                    setNombreFilter(e.target.value);
                                    setPagina(1);
                                }}
                                />
                        </div>
                        <div className={styles.filterItem}>
                            <p className={styles.p}>Costo máximo</p>
                                <input
                                value={costoFilter}
                                type="number"
                                className={styles.input}
                                onChange={(e) => {
                                    setCostoFilter(e.target.value);
                                    setPagina(1);
                                }}
                                />
                        </div>
                        <div className={styles.filterItem}>
                            <p className={styles.p}>Estado</p>
                            <select className={`${styles.select} ${styles.selectFilter}`}
                                        onChange={(e) => {
                            const value = e.target.value;
                            setEstadoFilter(value === "" ? "" : value === "true");
                            setPagina(1);
                            }}>
                                <option value="" className={styles.option}>Seleccione una opción</option>
                                <option value="true" className={styles.option}>Activa</option>
                                <option value="false" className={styles.option}>Inactiva</option>
                            </select>
                        </div>
                        <div className={styles.filterItem}>
                            <p className={styles.p}>Tipo de actividad</p>
                            <select className={`${styles.select} ${styles.selectFilter}`}
                                    value={tipoActividadFilter}
                                        onChange={(e) => {
                                            setTipoActividadFilter(e.target.value as any);
                                            setPagina(1);
                                        }}>
                                <option value="" className={styles.option}>Seleccione una opción</option>
                                {tipos ? (
                                    <>
                                    {tipos.map((tipo) => (
                                        <option value={tipo.id} className={styles.option}>{tipo.tipo_act_nombre}</option>
                                    ))}
                                    </>
                                ):( <> </> )}

                            </select>
                        </div>
                        <div className={styles.filterItem}>
                            <p className={styles.p}>Requiere inscripción
                            </p>
                            <select className={`${styles.select} ${styles.selectFilter}`} onChange={(e) => {
                            const value = e.target.value;
                            setInscripcionFilter(value === "" ? "" : value === "true");
                            setPagina(1);
                            }}>
                                <option value="" className={styles.option}>Seleccione una opción</option>
                                <option value="true" className={styles.option}>Si</option>
                                <option value="false" className={styles.option}>No</option>

                            </select>
                        </div>   

                    </div>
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
                            <motion.table className={styles.table}
                            initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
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
                                    <AnimatePresence>
                                        {actividadesPagina.map((act) => (
                                        <motion.tr key={act.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.2 }}>
                                            <td>
                                                <div className={styles.activityMainText}>{act.nombre}</div>
                                                <div className={styles.activityDetailText}>{act.descripcion}</div>
                                            </td>
                                            <td>{getNombreTipo(act.idTipoActividad)}</td>
                                            <td>{getNombreEspacio(act.idEspacio)}</td>
                                            <td>{act.fecha}</td>
                                            <td>{act.hora}</td>
                                            <td>${act.costo}</td>
                                            
                                            <td className={styles.actions}>
                                                <button className={styles.btnPrimary} onClick={() => abrirModalDetalle(act)}>
                                                    +info
                                                </button>
                                            </td>

                                            <td className={`${styles.actions} ${!tienePermiso() ? styles.blocked : ''}`}>
                                                <button className={styles.btnPrimary} onClick={() => abrirModalEdicion(act)}>
                                                    Editar
                                                </button>
                                            </td>
                                            
                                            <td className={`${styles.actions} ${!tienePermiso() ? styles.blocked : ''}`}>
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
                                        </motion.tr>
                                    ))}
                                    </AnimatePresence>
                                    
                                    {actividadesPagina.length === 0 && (
                                        <tr><td colSpan={8} className={styles.noData}>Sin actividades registradas</td></tr>
                                    )}
                                </tbody>
                            </motion.table>
                            </div>
                            {tienePermiso() ? (
                                <>
                                <div className={`${styles.reporte}`}>
                            <button onClick={handleReporte} className={styles.reportBtn}>
                                Descargar reporte
                                <img src="/download.svg"/>    
                            </button>    
                        </div> 
                                </>
                            ):(
                                <></>
                            )}
                            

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
                                        <select value={formIdTipo} onChange={e => setFormIdTipo(Number(e.target.value))} required>
                                            {tipos.map(t => <option key={t.id} value={t.id}>{t.tipo_act_nombre}</option>)}
                                        </select>
                                    </label>
                                    <label className={styles.formFieldFlex1}>
                                        Espacio / Lugar
                                        <select value={formIdEspacio} onChange={e => setFormIdEspacio(Number(e.target.value))} required>
                                            {espacios.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}
                                        </select>
                                    </label>
                                </div>

                                <label>
                                    Descripción
                                    <textarea value={formDescripcion} onChange={e => setFormDescripcion(e.target.value)} required />
                                </label>
                                
                                <label>
                                    Objetivo
                                    <textarea value={formObjetivo} onChange={e => setFormObjetivo(e.target.value)} required />
                                </label>

                                <div className={styles.formRow}>
                                    <label className={styles.formFieldFlex1}>
                                        Fecha Actividad
                                        <input type="date" value={formFechaAct} onChange={e => setFormFechaAct(e.target.value)} required/>
                                    </label>
                                    <label className={styles.formFieldFlex1}>
                                        Hora
                                        <input type="time" step="1" value={formHoraAct} onChange={e => setFormHoraAct(e.target.value)} required />
                                    </label>
                                </div>

                                <div className={styles.formRow}>
                                    <label className={styles.formFieldFlex1}>
                                        Costo ($)
                                        <input 
                                        type="number"
                                        value={formCosto}
                                        onChange={(e) => handleCostoChange(e.target.value)}
                                        required
                                        /></label>
                                    <label className={styles.formFieldFlex1}>
                                        Duración (hs)
                                        <input type="number" value={formDuracion} onChange={e => setFormDuracion(Number(e.target.value))} required/>
                                    </label>
                                </div>

                                <div className={styles.formRow}>
                                    <label className={styles.formFieldFlex1}>
                                        Tipo Pago
                                        <select
                                            value={formTipoPago ?? ""}
                                            required
                                            onChange={(e) =>
                                                setFormTipoPago(e.target.value === "" ? "SIN_PAGO" : e.target.value)}>
                                            <option value="EFECTIVO">Efectivo</option>
                                            <option value="TRANSFER">Transferencia</option>
                                            <option value="DEBITO">Débito</option>
                                            <option value="CREDITO">Crédito</option>
                                            <option value="SIN_PAGO">Sin pago</option>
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
                                        {getNombreTipo(actividadSeleccionada.idTipoActividad)}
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
                                        {actividadSeleccionada.tipoPago}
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
                                        {actividadSeleccionada.fecha}
                                    </div>
                                </div>

                                <div className={styles.detailItem}>
                                    <span className={styles.detailLabel}>Hora</span>
                                    <div className={styles.detailValueContainer}>
                                        {actividadSeleccionada.hora}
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
            </motion.div>
        </>
    );
}