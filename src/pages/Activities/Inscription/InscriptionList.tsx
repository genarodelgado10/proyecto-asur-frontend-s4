import { useEffect, useState } from "react";
import styles from "./InscriptionList.module.css"
import type {ActividadResponse} from "@/types/ActividadResponse.ts";
import Navbar from "@/components/Navbar";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";


export default function InscriptionList(){
    const [page, setPage] = useState(1);
    const navigate = useNavigate();
    
    const [activities, setActivities] = useState<ActividadResponse[]>()
    const [espaciosMap, setEspaciosMap] = useState<Record<number, EspacioResponse>>({});
    const [tiposMap, setTiposMap] = useState<Record<number, TipoActividadRsp>>({});

    
    const paginasTotales = Math.ceil(activities?.length / 5);
    const inicio = (page - 1) * 5;
    const actividadesPaginadas = activities?.slice(inicio, inicio + 5);

    const BASE_URL = import.meta.env.VITE_API_BASE;

    
const fetchGetActivityType = async (id: number) => {
  const res = await fetch(`${BASE_URL}/tipoactividad/obtener/${id}`, {credentials:"include"});
  if (!res.ok) return;
  const data = await res.json();

  setTiposMap(prev => ({...prev, [id]: data}));
};
const fetchGetSpace = async (id: number) => {
  const res = await fetch(`${BASE_URL}/espacios/obtener/${id}`, {credentials: "include"});
  if (!res.ok) return;
  const data = await res.json();

  setEspaciosMap(prev => ({...prev, [id]: data}));
};
    const handleDetails = (actividad: ActividadResponse) => {
        navigate("/activity/inscription/info", { state: { actividad } });
    };

    const fetchGETActivities = async () => {
        const res = await fetch(`${BASE_URL}/actividades/me`, {credentials: "include"});
        const data = await res.json();
        setActivities(data);
    }
    useEffect(()=>{
        fetchGETActivities();
    }, []);
        useEffect(() => {
  if (!activities) return;

  activities.forEach(a => {
    if (a.idEspacio && !espaciosMap[a.idEspacio]) {
      fetchGetSpace(a.idEspacio);
    }
    if (a.idTipoActividad && !tiposMap[a.idTipoActividad]) {
      fetchGetActivityType(a.idTipoActividad);
    }
  });
}, [activities]);

    return(
        <>
        <Navbar />
        <motion.div className={styles.div}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
            <h1>Mis Inscripciones</h1>
                {actividadesPaginadas ? (
                <>
                    <table className={styles.list}>
                    <thead className={styles.thead}>
                        <tr>
                            <th className={styles.th}>Nombre</th>
                            <th className={styles.th}>Fecha</th>
                            <th className={styles.th}>Hora</th>
                            <th className={styles.th}>Duracion</th>
                            <th className={styles.th}>Espacio</th>
                            <th className={styles.th}>Tipo de actividad</th>
                            <th className={styles.th}>Costo</th>
                            <th className={styles.th}></th>
                        </tr>
                    </thead>
                    <tbody>
                        {actividadesPaginadas.map(activity =>(
                            <>
                            <AnimatePresence>
                                <motion.tr className={`${styles.tr} ${activity.estado == false ? styles.blocked : ''}`}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.2 }}>
                                <td className={styles.td}>{activity.nombre}</td>
                                <td className={styles.td}>{activity.fecha}</td>
                                <td className={styles.td}>{activity.hora}</td>
                                <td className={styles.td}>{activity.duracion}</td>
                                <td className={styles.td}>{espaciosMap[activity.idEspacio]?.nombre ?? "Cargando..."}</td>
                                <td className={styles.td}>{tiposMap[activity.idTipoActividad]?.tipo_act_nombre ?? "Cargando..."}</td>
                                <td className={styles.td}>{activity.costo}</td>
                                <td className={styles.td}>
                                    <button onClick={() => {handleDetails(activity)}} className={styles.selectBtn}>Detalles</button>
                                </td>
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