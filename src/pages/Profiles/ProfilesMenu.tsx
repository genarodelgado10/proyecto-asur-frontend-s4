import { useNavigate } from "react-router-dom";
import styles from "./ProfilesMenu.module.css";
import Navbar from '@/components/Navbar';

export default function ProfilesMenu() {
  const navigate = useNavigate();
  const logo = "/android-chrome-512x512.png";

  return (
    <>
            <Navbar/>
            <div className={styles.page}>
      <div className={styles.card}>
        <img src={logo} alt="Logo ASUR" className={styles.logo} />
        <h1 className={styles.title}>Gestión de Perfiles</h1>

        <div className={styles.actions}>
          <button
            onClick={() => navigate("/profiles/new")}
            className={styles.buttonPrimary}
          >
            Ingresar Perfil
          </button>

          <button
            onClick={() => navigate("/profiles/list")}
            className={styles.buttonSecondary}
          >
            Listado de Perfiles
          </button>

          <button
            onClick={() => navigate("/profiles/access")}
            className={styles.buttonAccent}
            aria-label="Acceso de funcionalidades por perfil"
          >
            Acceso de funcionalidades
          </button>
        </div>
      </div>
    </div>
    </>
    
  );
}
