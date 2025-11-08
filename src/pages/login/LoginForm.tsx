import {useState} from "react";
import {useNavigate }from "react-router-dom";

import styles from "./LoginForm.module.css";

export default function LoginForm(){
    const navigate = useNavigate(); // Hook que permite navegar por routeo
    const [email, setEmail] = useState(""); 
    const [passwordd, setPassword] = useState(""); // Creo sets para poder modificar los datos
    const [error, setError] = useState("");
    
    // Creo un objeto de userlogin
    const userLogin = {
        username : email,
        password : passwordd
    }
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try{
            //Realizo la consulta HTTP y espero a que me devuelva algo
            const response = await fetch("http://localhost:8080/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(userLogin),
                credentials: "include"
            });
            if (!response.ok) {
            // Error de autenticación
            const errorData = await response.json();
            setError(errorData.message);
            return;
            } else {
                setError("");
                //Redirijo a /home
                navigate("/home");
            }
        } catch(err){
            //En caso de salir un error inesperado
            console.error("Error en login:", err);
        }
        
    }

    return(
        <div className={styles.div}>
            <form onSubmit={handleSubmit} className={styles.loginform}>
                <input
                    type="text"
                    className={`${styles.user} ${styles.input}`}
                    placeholder="Correo electrónico"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <input
                    type="password"
                    className={`${styles.password} ${styles.input}`}
                    placeholder="Contraseña"
                    value={passwordd}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                <button className={styles.button} type="submit">Ingresar</button>
                {error && <p style={{ color: "red" }}>{error}</p>}

                <a className={`${styles.a} ${styles.p}`} href="/reset">
                    ¿Has olvidado tu contraseña?
                </a>
                <a className={`${styles.a} ${styles.p}`} href="/register">
                    Crear usuario
                </a>
            </form>
        </div>
    )
}