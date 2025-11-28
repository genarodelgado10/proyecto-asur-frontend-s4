import styles from "@/pages/activities/Inscription/ActivityDetails.module.css"
import type { ActividadResponse } from "@/types/ActividadResponse";

interface ActivityDetailsProps{
    activity : ActividadResponse;
    onFinish: () => void;
}

export default function ActivityDetails({activity, onFinish}): ActivityDetailsProps {
    return(
        <>
            <div className={styles.data}>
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
            <div className={styles.info}><p className={styles.p}>{activity.idTipoActividad}</p></div>
            <p className={styles.desc}>Espacio</p>
            <div className={styles.info}><p className={styles.p}>{activity.idEspacio}</p></div>
            <p className={styles.desc}>Fecha de inscripcion</p>
            <div className={styles.info}><p className={styles.p}>{activity.fechaInscripcion}</p></div>
            </div>
                
            </div>
        <div className={styles.btns}>
                <button onClick={onFinish} className={styles.inscrBtn}>Inscribirse</button>
            </div>
        </>
    );
}