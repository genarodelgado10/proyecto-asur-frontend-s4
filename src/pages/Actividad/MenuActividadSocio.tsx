import styles from './MenuActividad.module.css'
import { useNavigate } from "react-router-dom";

const MenuActividadS = () => {
    const navigate = useNavigate();
    return (
    <div className={styles.container}>
      <h1 className={styles.title}>Menú de actividades</h1>

      <div className={styles.buttonGroup}>
        <button className={styles.button}
        onClick={() => navigate("/inscripcionActividad")}
        >Inscribirse a una actividad
        </button>
        <button className={styles.button}
        onClick={() => navigate("misActividades")}
        >Mis actividades
        </button>
      </div>
    </div>
  )
}
export default MenuActividadS
