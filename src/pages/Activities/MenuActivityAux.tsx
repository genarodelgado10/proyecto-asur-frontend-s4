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
              onClick={() => navigate("/activity/create")}
            >
              Crear actividad
            </button>

            <button
              className={styles.buttonSecondary}
              onClick={() => navigate("/activity/list")}
            >
              Listar actividad
            </button>

            <button
              className={styles.buttonSecondary}
              onClick={() => navigate("/activity/modify")}
            >
              Modificar actividad
            </button>

            <button
              className={styles.buttonSecondary}
              onClick={() => navigate("/activity/register")}
            >
              Inscribirse a una actividad
            </button>

            <button
              className={styles.buttonSecondary}
              onClick={() => navigate("/activity/registrations/me")}
            >
              Mis actividades
            </button>

            <button
              className={styles.buttonSecondary}
              onClick={() => navigate("/activity/registrations")}
            >
              Ver inscripciones
            </button>

            <button
              className={styles.buttonSecondary}
              onClick={() => navigate("/activity/reports")}
            >
              Generar reportes
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

