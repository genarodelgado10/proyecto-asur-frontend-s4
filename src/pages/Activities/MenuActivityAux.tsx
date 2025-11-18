import { useNavigate } from "react-router-dom";
import styles from "./MenuActivity.module.css"; 
import Navbar from "@/components/Navbar";

export default function MenuActivityA() {
  const navigate = useNavigate();
  const logo = "/android-chrome-512x512.png";

  return (
    <>
      <Navbar />
      <div className={styles.pageLarge}>
        <div className={styles.card}>
          <img src={logo} alt="Logo ASUR" className={styles.logo} />

          <h1 className={styles.title}>Menú de Actividades</h1>

          <div className={styles.actions}>
            <button
              className={styles.buttonSecondary}
              onClick={() => navigate("/crearActividad")}
            >
              Crear actividad
            </button>

            <button
              className={styles.buttonSecondary}
              onClick={() => navigate("/listarActividad")}
            >
              Listar actividad
            </button>

            <button
              className={styles.buttonSecondary}
              onClick={() => navigate("/modificarActividad")}
            >
              Modificar actividad
            </button>

            <button
              className={styles.buttonSecondary}
              onClick={() => navigate("/inscripcionActividad")}
            >
              Inscribirse a una actividad
            </button>

            <button
              className={styles.buttonSecondary}
              onClick={() => navigate("/misActividades")}
            >
              Mis actividades
            </button>

            <button
              className={styles.buttonSecondary}
              onClick={() => navigate("/inscripciones")}
            >
              Ver inscripciones
            </button>

            <button
              className={styles.buttonSecondary}
              onClick={() => navigate("/reportes")}
            >
              Generar reportes
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

