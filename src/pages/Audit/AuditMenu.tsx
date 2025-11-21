import { useNavigate } from "react-router-dom";
import styles from "./AuditMenu.module.css";
import Navbar from "@/components/Navbar";

export default function AuditMenu() {
  const navigate = useNavigate();
  const logo = "/android-chrome-512x512.png";

  return (
    <>
      <Navbar />
      <div className={styles.page}>
        <div className={styles.card}>
          <img src={logo} alt="Logo ASUR" className={styles.logo} />

          <h1 className={styles.title}>Gestión de Auditoría</h1>

          <div className={styles.actions}>
            <button
              className={styles.buttonPrimary}
              onClick={() => navigate("/audit/list")}
            >
              Listado de Auditoría
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
