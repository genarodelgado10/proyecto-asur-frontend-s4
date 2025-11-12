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
    let errorMessage = "Error al iniciar sesión";

    try {
        const text = await response.text();
        if (text) {
            const errorData = JSON.parse(text);
            errorMessage = errorData.message || errorMessage;
        }
    } catch (_) {
        // ignoramos si no hay cuerpo o no es JSON
    }

    setError(errorMessage);
    return;
} else {
    setError("");
    navigate("/home");
}
        } catch (err) {
        }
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
                    <a href="http://localhost:8080/oauth2/authorization/google"><img className={styles.googlelogin} src="Google__G__logo.svg.png"></img></a>
                </div>
            </form>
        </div>
    );
}