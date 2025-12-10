import { useNavigate } from "react-router-dom";
import styles from "./PasswordRestart.module.css";
import { motion } from "framer-motion";

export default function NewPassword(){
    const navigate = useNavigate();
    const handleClick = ()=>{
        navigate("/login");
    }
    return(
        <>
        <img src="/android-chrome-512x512.png" id={styles.logo}/>
        <motion.div className={styles.div}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
            <h1>Contraseña Actualizada con exito!</h1>
            <button onClick={handleClick}>Regresar</button>
        </motion.div>
        </>
        
    );
}