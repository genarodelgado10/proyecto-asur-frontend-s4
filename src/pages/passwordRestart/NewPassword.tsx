import { useNavigate } from "react-router-dom";
import styles from "./PasswordRestart.module.css";

export default function NewPassword(){
    const navigate = useNavigate();
    const handleClick = ()=>{
        navigate("/login");
    }
    return(
        <>
        <img src="/android-chrome-512x512.png" id={styles.logo}/>
        <div className={styles.div}>
            <h1>Contraseña Actualizada con exito!</h1>
            <button onClick={handleClick}>Regresar</button>
        </div>
        </>
        
    );
}