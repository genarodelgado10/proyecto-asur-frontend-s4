import styles from "@/pages/Activities/Inscription/Confirm.module.css"
import type { ActividadResponse } from "@/types/ActividadResponse";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const API_BASE = import.meta.env.VITE_API_BASE;

interface ConfirmProps {
  activity: ActividadResponse;
  onFinish: () => void;
}

export default function Confirm({ activity, onFinish }: ConfirmProps) {
  const [idActividad, setIdActividad] = useState<number | null>();

  const fetchGETActivity = async (name: string) => {
    try {
      const res = await fetch(`${API_BASE}/actividades/obtenerID?nombre=${name}`, {
        credentials: "include",
      });
      const data = await res.json();
      setIdActividad(data.idActividad);
    } catch (err: unknown) {
      console.error(err);
    }
  };

  

  const handleConfirm = async () => {
    try{
    const res = await fetch(`${API_BASE}/inscripcion/crear`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        idActividad: idActividad,
      }),
    });
    if(res.ok){
      alert("Inscripto correctamente a la actividad");
    } else {
      alert("No se realizo correctamente la inscripcion");
    }
    } catch (err: unknown){
      alert("No se realizo correctamente la inscripcion");
      console.log(err);
    }
    

    onFinish();
  };

  useEffect(() => {
      fetchGETActivity(activity.nombre);
  }, [activity]);

  return (
    <motion.div className={styles.div}
    initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
      <h1 className={styles.h1}>¿Desea realizar la inscripción?</h1>


      <div className={styles.btns}>
        <button onClick={handleConfirm} className={styles.confirm}>Confirmar</button>
        <button className={styles.cancel} onClick={onFinish}>Cancelar</button>
      </div>
    </motion.div>
  );
}