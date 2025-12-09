import Navbar from "@/components/Navbar";
import styles from "./InscriptionListADM.module.css"
import type { InscriptionResponse } from "@/types/InscriptionResponse";
import type { TipoActividadRsp } from "@/types/TipoActividadRsp";
import type {Usuario} from "@/types/UsuarioResponse";
import { useState, useEffect } from "react";
import type { ActividadResponse } from "@/types/ActividadResponse";
import { AnimatePresence, motion } from "framer-motion";

export default function InscriptionListADM(){
    const [inscriptions, setInscriptions] = useState<InscriptionResponse[]>();
    const [page, setPage] = useState(1);
    const [usuariosMap, setUsuariosMap] = useState<Record<number, Usuario>>({});
    const [activitiesMap, setActivitiesMap] = useState<Record<number, ActividadResponse>>({});
    const [tiposMap, setTiposMap] = useState<Record<number, TipoActividadRsp>>({});
    const BASE_URL = import.meta.env.VITE_API_BASE;

    const [fechaInicioFilter, setFechaInicioFilter] = useState("");
    const [fechaFinFilter, setFechaFinFilter] = useState("");
    const [cancelacionFilter, setCancelacionFilter] = useState("");
    const [nombreFilter, setNombreFilter] = useState("");
    const [tipoActividadFilter, setTipoActividadFilter] = useState("");

    
    const paginasTotales = Math.ceil(inscriptions?.length / 5);
    const inicio = (page - 1) * 5;
    const inscripcionesPaginadas = inscriptions?.slice(inicio, inicio + 5);

    const commonOpts: RequestInit = {
  credentials: "include",
  headers: {
    "Content-Type": "application/json",
  },
};

    const fetchGETInscriptions = async () => {
        const res = await fetch(`${BASE_URL}/inscripcion/listar/filtro?fechaInicio=${fechaInicioFilter}&fechaFin=${fechaFinFilter}&cancelacion=${cancelacionFilter}&nomActividades=${nombreFilter}&nomTipoActividad=${tipoActividadFilter}`, {credentials: "include"});
        const data = await res.json();
        setInscriptions(data);
    }
    const fetchGETUser = async (id : number) => {
        const res = await fetch(`${BASE_URL}/usuarios/obtener/${id}`, {credentials: "include"});
        const data = await res.json();
        setUsuariosMap(prev => ({...prev, [id]: data}));
    }
    const fetchGETActivity = async (id : number) => {
        const res = await fetch(`${BASE_URL}/actividades/obtener/${id}`, {credentials: "include"})
        if (!res.ok) return;
        const data = await res.json();

        setActivitiesMap(prev => ({...prev, [id]: data}));
    }
    const fetchGetActivityType = async (id: number) => {
        const res = await fetch(`${BASE_URL}/tipoactividad/obtener/${id}`, {credentials:"include"});
        if (!res.ok) return;
        const data = await res.json();

        setTiposMap(prev => ({...prev, [id]: data}));
    };
    const handleReporte = async () => {
    const res = await fetch(
        `${BASE_URL}/reportes/inscripciones/xlsx?fechaInicio=${fechaInicioFilter}&fechaFin=${fechaFinFilter}&cancelacion=${cancelacionFilter}&nomActividades=${nombreFilter}&nomTipoActividad=${tipoActividadFilter}`,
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

        useEffect(()=>{
            fetchGETInscriptions();
        }, [fechaInicioFilter, fechaFinFilter, cancelacionFilter, nombreFilter, tipoActividadFilter]);

        
  useEffect(()=>{
        if (!inscriptions) return;

            inscriptions?.forEach(i => {
            if(i.idActividad && !activitiesMap[i.idActividad]){
                fetchGETActivity(i.idActividad);
            }
            if(i.idUsuario && !usuariosMap[i.idUsuario]){
                fetchGETUser(i.idUsuario);
            }
        });
        }, [inscriptions]);
        useEffect(() => {
            Object.values(activitiesMap).forEach(a =>{
                if (a.idTipoActividad && !tiposMap[a.idTipoActividad]) {
                fetchGetActivityType(a.idTipoActividad);
            }
            })
        },[activitiesMap])



    return(
        <>
        <Navbar/>
        <motion.div className={styles.div}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
            <h2>Inscripciones</h2>
            <div className={styles.filter}>
                        <div className={styles.filterItem}>
                            <p className={styles.p}>Nombre de actividad</p>
                            <input value={nombreFilter} type="text" className={styles.input} onChange={(e) => setNombreFilter(e.target.value)}></input>
                        </div>
                        <div className={styles.filterItem}>
                            <p className={styles.p}>Tipo de actividad</p>
                            <select className={`${styles.select} ${styles.selectFilter}`}
                                    value={tipoActividadFilter}
                                        onChange={(e) => {
                                            setTipoActividadFilter(e.target.value as any);
                                            setPage(1);
                                        }}>
                                <option value="" className={styles.option}>Seleccione una opcion</option>
                                {tiposMap ? (
                                    <>
                                   {Object.values(tiposMap).map((tipo) => (
                                        <option value={tipo.tipo_act_nombre} className={styles.option}>
                                            {tipo.tipo_act_nombre}
                                        </option>
                                    ))}
                                    </>
                                ):(
                                    <>
                                    </>
                                )}

                            </select>
                        </div>
                        <div className={styles.filterItem}>
                            <p className={styles.p}>Fecha de Inicio</p>
                            <input value={fechaInicioFilter} type="date" className={styles.input} onChange={(e) => setFechaInicioFilter(e.target.value)}></input>
                        </div>
                        <div className={styles.filterItem}>
                            <p className={styles.p}>Fecha de Fin</p>
                            <input value={fechaFinFilter} type="date" className={styles.input} onChange={(e) => setFechaFinFilter(e.target.value)}></input>
                        </div>
                        <div className={styles.filterItem}>
                            <p className={styles.p}>Cancelacion</p>
                            <select className={`${styles.select} ${styles.selectFilter}`}
                                        onChange={(e) => {
                            const value = e.target.value;
                            setCancelacionFilter(value === "" ? "" : value === "true");
                            }}>
                                <option value="" className={styles.option}>Seleccione una opcion</option>
                                <option value="true" className={styles.option}>Si</option>
                                <option value="false" className={styles.option}>No</option>
                            </select>
                        </div>
        </div>

                           
            {inscripcionesPaginadas ? (
                <>
                <table className={styles.list}>
                    <thead className={styles.thead}>
                        <tr>
                            <th className={styles.th}>Actividad</th>
                            <th className={styles.th}>Tipo de actividad</th>
                            <th className={styles.th}>Usuario</th>
                            <th className={styles.th}>Fecha</th>
                            <th className={styles.th}>Cancelada</th>
                        </tr>
                    </thead>
                    <tbody>
                        {inscripcionesPaginadas.map(inscription =>(
                            <>
                            <AnimatePresence>
                                <motion.tr className={styles.tr}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.2 }}>
                                <td className={styles.td}>{activitiesMap[inscription.idActividad]?.nombre ?? "Cargando..."}</td>
                                <td className={styles.td}>{tiposMap[activitiesMap[inscription.idActividad]?.idTipoActividad]?.tipo_act_nombre ?? "Cargando..."}</td>
                                <td className={styles.td}>{usuariosMap[inscription.idUsuario]?.correo ?? "Cargando..."}</td>
                                <td className={styles.td}>{inscription.fechaInscripcion}</td>
                                <td className={styles.td}>{inscription.insCancelada ? ("Si"):("No")}</td>
                            </motion.tr>
                            </AnimatePresence>
                            
                            </>
                        ))}
                    </tbody>
                </table>
                </>
                    
                
            ) : (
                <p>Cargando actividades...</p>
            )}
            <div className={`${styles.reporte}`}>
                            <button onClick={handleReporte} className={styles.reportBtn}>
                                Descargar reporte
                                <img src="/download.svg"/>    
                            </button>    
                        </div> 
            <div className={styles.page}>
                    <p>Pagina {page} de {paginasTotales}</p>
                    <div className={styles.buttonContainer}>
                        <button onClick={() => setPage(p => Math.max(p - 1, 1))} disabled={page === 1}  className={styles.pageBtn}>Pagina anterior</button>
                        <button onClick={() => setPage(p => Math.min(p + 1, paginasTotales))} disabled={page === paginasTotales || paginasTotales === 0} className={styles.pageBtn}>Siguiente pagina</button>
                    </div>
                    
                    </div>
        </motion.div>
        </>
    );
}