import { useNavigate } from "react-router-dom";
import styles from "./AuditMenu.module.css";
import Navbar from "@/components/Navbar";
import { motion } from "framer-motion";


export default function AuditMenu() {
  const navigate = useNavigate();
  const logo = "/android-chrome-512x512.png";

  return (
    <>
      <Navbar />
      <motion.div className={styles.page}
      initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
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
      </motion.div>
    </>
  );
}
