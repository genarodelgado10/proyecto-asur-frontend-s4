import styles from './Inicial.module.css'
import Navbar from '@/components/Navbar';
import { useNavigate } from 'react-router-dom';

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
        <div className={styles.landing}>
            <div className={styles.arriba}>
            <div className={styles.izq}>
                <h1 className={`${styles.h1} ${styles.bienvenido}`}>Aqui es donde ingresas al sistema</h1>
                <button onClick={handleRegister} className={styles.button}>Registrarse</button>
                <button onClick={handleLogin} className={styles.button}>Iniciar Sesion</button>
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
        </div>
            
        
            
        </>
    );
}