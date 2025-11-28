import type { ActividadResponse } from "@/types/ActividadResponse";
import styles from "@/pages/Activities/Inscription/Activitylist.module.css"
import { useEffect, useState } from "react";
    interface ActivityListProps {
    activityName: string;
    }

export default function ActivityList({ activityName, onSelect }: ActivityListProps){



    const BASE_URL = import.meta.env.VITE_API_BASE;
    const [activities, setActivities] = useState<ActividadResponse[]>()
    const [page, setPage] = useState(1);

    const fetchActivityList = async() => {
        try{
            setPage(1);
            const res = await fetch(`${BASE_URL}/actividades/listar/filtro?estado=true&nomActividad=${activityName}&inscripcion=true`, {credentials:"include"});
            const data = await res.json();
            setActivities(data);
        } catch(e: any){
            console.log("error");
        }
    }
    useEffect(()=>{
        fetchActivityList();
    }, [activityName]);
    
    const paginasTotales = Math.ceil(activities?.length / 5);
    const inicio = (page - 1) * 5;
    const actividadesPaginadas = activities?.slice(inicio, inicio + 5);

    return (
        <>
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
                            <tr className={styles.tr}>
                                <td className={styles.td}>{activity.nombre}</td>
                                <td className={styles.td}>{activity.fecha}</td>
                                <td className={styles.td}>{activity.hora}</td>
                                <td className={styles.td}>{activity.duracion}</td>
                                <td className={styles.td}>{activity.idEspacio}</td>
                                <td className={styles.td}>{activity.idTipoActividad}</td>
                                <td className={styles.td}>{activity.costo}</td>
                                <td className={styles.td}>
                                    <button onClick={() => {onSelect(activity)}} className={styles.selectBtn}>Seleccionar</button>
                                </td>
                            </tr>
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
        </>
    );
}