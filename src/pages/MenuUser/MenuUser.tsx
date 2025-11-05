import styles from "./MenuUser.module.css";
import { useNavigate } from "react-router-dom";

export default function MenuUser(){
const navigate = useNavigate();
    const handleRegister = () => {
        navigate("/register");
    }
    const handleList = () => {
        navigate("/user/list");
    }
    const handleReturn = () => {
        navigate("/home");
    }


    return(
        <>
        <img src="/android-chrome-512x512.png" className={styles.logo}/>
        <div className={styles.div}>
            <h1>Menu de usuario</h1>
            <div className={styles.botones}>
            <button onClick={handleRegister} className={styles.button}>Registro de usuario</button>
            <button onClick={handleList} className={styles.button}>Listado de usuario</button>
            <button onClick={handleReturn} className={styles.button}>Regresar</button>
            </div>
            
        </div>
        
        </>
    );
}