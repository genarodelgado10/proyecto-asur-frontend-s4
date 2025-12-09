import styles from "@/pages/activities/Inscription/ActivityDetails.module.css"
import type { ActividadResponse } from "@/types/ActividadResponse";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import type { TipoActividadRsp } from "@/types/TipoActividadRsp";
import type { EspacioResponse } from "@/types/EspacioResponse";
const API_BASE = import.meta.env.VITE_API_BASE;


interface ActivityDetailsProps{
    activity : ActividadResponse;
    onFinish: () => void;
}

export default function ActivityDetails({activity, onFinish}): ActivityDetailsProps {
    
    const [tipoActividad, setTipoActividad] = useState<TipoActividadRsp>();
    const [espacio, setEspacio] = useState<EspacioResponse>();
    
    const fetchGetActivityType = async (id : number) => {
    const res = await fetch(`${API_BASE}/tipoactividad/obtener/${id}`, {credentials: "include"});
    const data = await res.json();
    if(res.ok){
        setTipoActividad(data);
    }
    }
    const fetchGetSpace = async (id : number) => {
        const res = await fetch(`${API_BASE}/espacios/obtener/${id}`, {credentials: "include"});
        const data = await res.json();
        setEspacio(data);
        
    }
    useEffect(() => {
        if (activity?.idTipoActividad !== undefined) {
            fetchGetActivityType(activity?.idTipoActividad);
        }
        fetchGetSpace(activity?.idEspacio);
    }, [activity]);
    return(
        <>
            <motion.div className={styles.data}
            initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
                <div className={styles.izq}>
                <p className={styles.desc}>Nombre de la actividad</p>
            <div className={styles.info}><p className={styles.p}>{activity.nombre}</p></div>
                <p className={styles.desc}>Descripcion</p>
            <div className={styles.info}><p className={styles.p}>{activity.descripcion}</p></div>
                <p className={styles.desc}>Objetivo</p>
            <div className={styles.info}><p className={styles.p}>{activity.objetivo}</p></div>
                <p className={styles.desc}>Fecha</p>
            <div className={styles.info}><p className={styles.p}>{activity.fecha}</p></div>
                <p className={styles.desc}>Hora</p>
            <div className={styles.info}><p className={styles.p}>{activity.hora}</p></div>
            </div>
            <div className={styles.der}>
                <p className={styles.desc}>Costo</p>
            <div className={styles.info}><p className={styles.p}>{activity.costo}</p></div>
            <p className={styles.desc}>Tipo de pago</p>
            <div className={styles.info}><p className={styles.p}>{activity.tipoPago}</p></div>
            <p className={styles.desc}>Tipo de actividad</p>
            <div className={styles.info}><p className={styles.p}>{tipoActividad?.tipo_act_nombre}</p></div>
            <p className={styles.desc}>Espacio</p>
            <div className={styles.info}><p className={styles.p}>{espacio?.nombre}</p></div>
            <p className={styles.desc}>Fecha de inscripcion</p>
            <div className={styles.info}><p className={styles.p}>{activity.fechaInscripcion}</p></div>
            </div>
                
            </motion.div>
        <div className={styles.btns}>
                <button onClick={onFinish} className={styles.inscrBtn}>Inscribirse</button>
            </div>
        </>
    );
}