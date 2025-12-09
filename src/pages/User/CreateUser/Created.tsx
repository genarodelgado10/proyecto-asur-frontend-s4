import {useNavigate} from "react-router-dom";
import styles from "./CreateUser.module.css"
import { motion } from "framer-motion";
export default function Created(){
    const navigate = useNavigate();
    const handleReturn = ()=>{
        navigate("/login");
    }

    return(
        <>
        <motion.div className={styles.div}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
            <h1 className={styles.h1}>Usuario Registrado con exito!</h1>
            <button type="button" onClick={handleReturn} id="return">Volver</button>
        </motion.div>
        </>
    );
}