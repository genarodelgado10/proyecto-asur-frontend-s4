import { useNavigate } from 'react-router-dom';
import styles from './Ended-session.module.css';

export default function Endedsession(){
    const navigate = useNavigate();
    
    const handleReturn = () => {
        navigate("/login");
    };
    return(
        <>
            <div className={styles.div}>
            <img src="/android-chrome-512x512.png" id={styles.logo}/>
                <h1>Sesion expirada o no válida</h1>
            <button onClick={handleReturn}>Volver</button>
            </div>
        </>
    );
}