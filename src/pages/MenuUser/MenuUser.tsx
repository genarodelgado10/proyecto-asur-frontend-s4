import styles from "./MenuUser.module.css";

export default function MenuUser(){
    return(
        <>
        <div className={styles.div}>
            <h1>Menu de usuario</h1>
            <button>Registro de usuario</button>
            <button>Listado de usuario</button>
            <button>Regresar</button>
        </div>
        
        </>
    );
}