import styles from "./Details.module.css"
import type { ActividadResponse } from "@/types/ActividadResponse";
import { useEffect, useState } from "react";
import type { TipoActividadRsp } from "@/types/TipoActividadRsp.ts";
import type { EspacioResponse } from "@/types/EspacioResponse.ts";
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { motion } from "framer-motion";

const API_BASE = import.meta.env.VITE_API_BASE;

export default function Details(){

    const [tipoActividad, setTipoActividad] = useState<TipoActividadRsp>();
    const [espacio, setEspacio] = useState<EspacioResponse>();
    const [idActividad, setIdActividad] = useState();
    const { state } = useLocation();
    const [activity, setActivity] = useState<ActividadResponse>();
    const navigate = useNavigate();

    const handleCancel = async (id : number) => {
        const res = await fetch(`${API_BASE}/inscripcion/eliminar/${id}`, {method: "DELETE", credentials: "include"});
        if(!res.ok){
            alert("Ha surgido un error");
        } else{
            alert("Inscripcion cancelada correctamente");
            navigate("/activity")
        }
    }

    const fetchGETActivityID = async (nombre : string) =>{
        const res = await fetch(`${API_BASE}/actividades/obtenerID?nombre=${nombre}`, {credentials: "include"});
        const data = await res.json();
        setIdActividad(data.idActividad);
    }
    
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
    setActivity(state?.actividad);
        if (activity?.idTipoActividad !== undefined) {
            fetchGetActivityType(activity?.idTipoActividad);
        }
        if(activity?.idEspacio !== undefined){
            fetchGetSpace(activity?.idEspacio);
        }
        if(activity?.nombre !== undefined){
            fetchGETActivityID(activity?.nombre);
        }
    }, [activity]);
    return(
        <>
        <Navbar/>
        <motion.div className={styles.div}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
            <h1>Detalles</h1>
            <div className={styles.data}>
                <div className={styles.izq}>
                <p className={styles.desc}>Nombre de la actividad</p>
            <div className={styles.info}><p className={styles.p}>{activity?.nombre}</p></div>
                <p className={styles.desc}>Descripcion</p>
            <div className={styles.info}><p className={styles.p}>{activity?.descripcion}</p></div>
                <p className={styles.desc}>Objetivo</p>
            <div className={styles.info}><p className={styles.p}>{activity?.objetivo}</p></div>
                <p className={styles.desc}>Fecha</p>
            <div className={styles.info}><p className={styles.p}>{activity?.fecha}</p></div>
                <p className={styles.desc}>Hora</p>
            <div className={styles.info}><p className={styles.p}>{activity?.hora}</p></div>
            </div>
            <div className={styles.der}>
                <p className={styles.desc}>Costo</p>
            <div className={styles.info}><p className={styles.p}>{activity?.costo}</p></div>
            <p className={styles.desc}>Tipo de pago</p>
            <div className={styles.info}><p className={styles.p}>{activity?.tipoPago}</p></div>
            <p className={styles.desc}>Tipo de actividad</p>
            <div className={styles.info}><p className={styles.p}>{tipoActividad?.tipo_act_nombre}</p></div>
            <p className={styles.desc}>Espacio</p>
            <div className={styles.info}><p className={styles.p}>{espacio?.nombre}</p></div>
            <p className={styles.desc}>Fecha de inscripcion</p>
            <div className={styles.info}><p className={styles.p}>{activity?.fechaInscripcion}</p></div>
            </div>
                
            </div>
        <div className={styles.btns}>
                <button onClick={() =>{navigate("/activity/inscription/me")}} className={styles.return}>Volver</button>
                <button onClick={() =>{handleCancel(idActividad)}} className={styles.cancel}>Cancelar Inscripcion</button>
            </div>
        </motion.div>
            
        </>
    );
    

}