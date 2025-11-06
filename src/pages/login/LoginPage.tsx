import styles from "./LoginPage.module.css";
import LoginForm from "./LoginForm"

export default function LoginPage(){
    return(
        <>
        <div className={styles.div}>
            <img src="/android-chrome-512x512.png" id={styles.logo}/>
            <h1 className={styles.h1}>Inicio de sesión</h1>
            <LoginForm/>
            </div>
        </>
    )
}