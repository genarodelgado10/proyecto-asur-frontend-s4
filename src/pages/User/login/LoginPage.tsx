import styles from "./LoginPage.module.css";
import LoginForm from "./LoginForm"
import { motion } from "framer-motion";

export default function LoginPage(){
    return(
        <>
        <motion.div className={styles.div}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
            <img src="/android-chrome-512x512.png" id={styles.logo}/>
            <h1 className={styles.h1}>Inicio de sesión</h1>
            <LoginForm/>
        </motion.div>
        </>
    )
}