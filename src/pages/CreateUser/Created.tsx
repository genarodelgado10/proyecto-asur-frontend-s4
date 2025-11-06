import {useNavigate} from "react-router-dom";
import styles from "./CreateUser.module.css"
export default function Created(){
    const navigate = useNavigate();
    const handleReturn = ()=>{
        navigate("/login");
    }

    return(
        <>
        <div className={styles.div}>
            <h1 className={styles.h1}>Usuario Registrado con exito!</h1>
            <button type="button" onClick={handleReturn} id="return">Volver</button>
        </div>
        </>
    );
}