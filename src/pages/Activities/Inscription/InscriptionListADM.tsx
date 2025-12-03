import Navbar from "@/components/Navbar";
import styles from "./InscriptionListADM.module.css"
import type { InscriptionResponse } from "@/types/InscriptionResponse";
import type { TipoActividadRsp } from "@/types/TipoActividadRsp";
import type {Usuario} from "@/types/UsuarioResponse";
import { useState, useEffect } from "react";
import type { ActividadResponse } from "@/types/ActividadResponse";

export default function InscriptionListADM(){
    const [inscriptions, setInscriptions] = useState<InscriptionResponse[]>();
    const [page, setPage] = useState(1);
    const [usuariosMap, setUsuariosMap] = useState<Record<number, Usuario>>({});
    const [activitiesMap, setActivitiesMap] = useState<Record<number, ActividadResponse>>({});
    const [tiposMap, setTiposMap] = useState<Record<number, TipoActividadRsp>>({});
    const BASE_URL = import.meta.env.VITE_API_BASE;

    const paginasTotales = Math.ceil(inscriptions?.length / 5);
    const inicio = (page - 1) * 5;
    const inscripcionesPaginadas = inscriptions?.slice(inicio, inicio + 5);

    const fetchGETInscriptions = async () => {
        const res = await fetch(`${BASE_URL}/inscripcion/listar/filtro`, {credentials: "include"});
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

        useEffect(()=>{
            fetchGETInscriptions();
        }, []);

        
  useEffect(()=>{
            inscriptions?.forEach(i => {
            if(i.idActividad && !activitiesMap[i.idActividad]){
                fetchGETActivity(i.idActividad);
            }
            if(i.idUsuario && !usuariosMap[i.idUsuario]){
                fetchGETUser(i.idUsuario);
            }
            Object.values(activitiesMap).forEach(a =>{
                if (a.idTipoActividad && !tiposMap[a.idTipoActividad]) {
                fetchGetActivityType(a.idTipoActividad);
            }
            })
            
        });
        }, [inscriptions, activitiesMap, usuariosMap, tiposMap]);



    return(
        <>
        <Navbar/>
        <div className={styles.div}>
            <h1>Inscripciones</h1>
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
                            <tr className={styles.tr}>
                                <td className={styles.td}>{activitiesMap[inscription.idActividad]?.nombre ?? "Cargando..."}</td>
                                <td className={styles.td}>{tiposMap[activitiesMap[inscription.idActividad]?.idTipoActividad]?.tipo_act_nombre ?? "Cargando..."}</td>
                                <td className={styles.td}>{usuariosMap[inscription.idUsuario]?.correo ?? "Cargando..."}</td>
                                <td className={styles.td}>{inscription.fechaInscripcion}</td>
                                <td className={styles.td}>{inscription.insCancelada ? ("Si"):("No")}</td>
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
        </div>
        </>
    );
}