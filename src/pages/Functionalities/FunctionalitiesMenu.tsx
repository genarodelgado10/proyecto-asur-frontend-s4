import { useNavigate } from "react-router-dom";
import styles from "./FunctionalitiesMenu.module.css";
import Navbar from '@/components/Navbar';
import { motion } from "framer-motion";


export default function FunctionalitiesMenu() {
  const navigate = useNavigate();
  const logo = "/android-chrome-512x512.png"; 

  return (
    <>
    <Navbar/>
    <div className={styles.page}>
      <motion.div className={styles.card}
      initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
        <img src={logo} alt="Logo ASUR" className={styles.logo} />
        
        <h1 className={styles.title}>Gestión de Funcionalidades</h1>

        <div className={styles.actions}>
          <button
            onClick={() => navigate("/functionalities/new")}
            className={styles.buttonPrimary}
          >
            Ingresar Funcionalidad
          </button>

          <button
            onClick={() => navigate("/functionalities/list")}
            className={styles.buttonSecondary}
          >
            Listado de Funcionalidades
          </button>
        </div>
      </motion.div>
    </div>
    </>
    
  );
}
