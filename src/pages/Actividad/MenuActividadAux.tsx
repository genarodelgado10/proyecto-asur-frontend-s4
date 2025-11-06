import styles from './MenuActividad.module.css';
import { useNavigate } from "react-router-dom";

const MenuActividadA = () => {
  const navigate = useNavigate();
  return (
    <div className={styles.wrapper}>
      <div className={styles.container}>
        <h1 className={styles.title}>Menú de actividades</h1>

        <div className={styles.buttonGroup}>
          <button className={styles.button} onClick={() => navigate("/crearActividad")}>
            Crear actividad
          </button>
          <button className={styles.button} onClick={() => navigate("/listarActividad")}>
            Listar actividad
          </button>
          <button className={styles.button} onClick={() => navigate("/modificarActividad")}>
            Modificar actividad
          </button>
          <button className={styles.button} onClick={() => navigate("/inscripcionActividad")}>
            Inscribirse a una actividad
          </button>
          <button className={styles.button} onClick={() => navigate("/misActividades")}>
            Mis actividades
          </button>
          <button className={styles.button} onClick={() => navigate("/inscripciones")}>
            Ver inscripciones
          </button>
          <button className={styles.button} onClick={() => navigate("/reportes")}>
            Generar reportes
          </button>
        </div>
      </div>
    </div>
  );
};

export default MenuActividadA;

