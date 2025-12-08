import styles from './Unauthorized.module.css'
import { useNavigate } from 'react-router-dom';
import { motion } from "framer-motion";
export default function Unauthorized(){
    const navigate = useNavigate();
    const handleReturn = () => {
        navigate(-1);
    };
    return(
        <>
        <motion.div className={styles.div}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
            <img src="/android-chrome-512x512.png" id={styles.logo}/>
            <h1 className={styles.h1}>Usted no tiene permisos para acceder a esta pagina</h1>
            <button onClick={handleReturn}>Volver</button>
        </motion.div>
        </>
    );
}