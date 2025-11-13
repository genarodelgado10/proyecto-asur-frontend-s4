import { useNavigate } from "react-router-dom";
import styles from "./ProfilesAccessMenu.module.css";

export default function ProfilesAccessMenu() {
  const navigate = useNavigate();
  const logo = "/android-chrome-512x512.png";

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <img src={logo} alt="Logo ASUR" className={styles.logo} />
        <h1 className={styles.title}>Acceso de Funcionalidades</h1>

        <div className={styles.actions}>
          <button
            onClick={() => navigate("/profiles/access/assign")}
            className={styles.buttonPrimary}
          >
            Asignar funcionalidades a Perfil
          </button>

          <button
            onClick={() => navigate("/profiles/access/list")}
            className={styles.buttonSecondary}
          >
            Listado de accesos por Perfil
          </button>

          <button
            onClick={() => navigate("/profiles")}
            className={styles.buttonSecondary}
          >
            Volver a menú
          </button>
        </div>
      </div>
    </div>
  );
}
