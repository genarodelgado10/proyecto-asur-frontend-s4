import styles from './Unauthorized.module.css'
import { useNavigate } from 'react-router-dom';
export default function Unauthorized(){
    const navigate = useNavigate();
    const handleReturn = () => {
        navigate(-1);
    };
    return(
        <>
        <div className={styles.div}>
            <img src="/android-chrome-512x512.png" id={styles.logo}/>
            <h1 className={styles.h1}>Usted no tiene permisos para acceder a esta pagina</h1>
            <button onClick={handleReturn}>Volver</button>
        </div>
        </>
    );
}