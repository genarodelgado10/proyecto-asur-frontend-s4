import styles from './Inicial.module.css'
import Navbar from '@/components/Navbar';
import { useNavigate } from 'react-router-dom';
import { motion } from "framer-motion";

export default function Inicial(){
    const navigate = useNavigate();

    const handleLogin = () => {
        navigate("/login");
    }
    const handleRegister = () => {
        navigate("/register")
    }

    return (
        <>
        <Navbar/>
        <motion.div className={styles.landing}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
            <div className={styles.arriba}>
            <div className={styles.izq}>
                <h1 className={`${styles.h1} ${styles.bienvenido}`}>Portal de Usuarios</h1>
                <button onClick={handleRegister} className={styles.button}>Registrarse</button>
                <button onClick={handleLogin} className={styles.button}>Iniciar Sesión</button>
            </div>
            <div className={styles.der}>
                <img src="/android-chrome-512x512.png" id={styles.logo}/>
                <h1 className={styles.h1}>ASUR</h1>
                <h2 className={styles.h2}>Asociación de Sordos del Uruguay</h2>
                <div className={`${styles.div} ${styles.redes}` }>
                    <a className={styles.a} href="https://www.facebook.com/asur1928" target="_blank"><img src="/Facebook_Logo_(2019).png" className={styles.facebook}/></a>
                    <a className={styles.a} href="https://www.instagram.com/asur1928/" target='_blank' ><img src="Instagram_icon.png" className={styles.instagram}/></a>
                </div>
            </div>
            </div>
            <div className={styles.abajo}>
                <p className={styles.p}>Bienvenidos a la página oficial de ASUR. Somos la institución social más antigua de la Comunidad Sorda Uruguaya, fundada el 5 de mayo de 1928.</p>
            </div>
        </motion.div>
            
        
            
        </>
    );
}