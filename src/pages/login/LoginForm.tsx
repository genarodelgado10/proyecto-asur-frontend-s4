import { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./LoginForm.module.css";

export default function LoginForm() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [passwordd, setPassword] = useState("");
    const [error, setError] = useState("");

    const userLogin = {
        username: email,
        password: passwordd
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await fetch("http://localhost:8080/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(userLogin),
                credentials: "include"
            });

            if (!response.ok) {
                const errorData = await response.json();
                setError(errorData.message);
                return;
            } else {
                setError("");
                navigate("/home");
            }
        } catch (err) {
            console.error("Error en login:", err);
        }
    };
    const abrirVentana = () => {
    window.open(
      "http://localhost:8080/oauth2/authorization/google",     // URL
      "_blank",                     // nombre (o _blank para nueva)
      "width=800,height=600"        // opciones: tamaño, posición, etc.
    );
  };
  

    return (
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

                <div className={styles.linksContainer}>
                    <a className={`${styles.a} ${styles.p}`} href="/reset/ingresar">
                        ¿Has olvidado tu contraseña?
                    </a>
                    <a className={`${styles.a} ${styles.p}`} href="/register">
                        Crear usuario
                    </a>
                    <a
                        className={`${styles.a} ${styles.p}`}
                        onClick={(e) => {
                            e.preventDefault();
                            navigate(-1);
                        }}
                        href="#"
                    >
                        Regresar
                    </a>
                    <a><img onClick={abrirVentana} className={styles.googlelogin} src="Google__G__logo.svg.png"></img></a>
                </div>
            </form>
        </div>
    );
}