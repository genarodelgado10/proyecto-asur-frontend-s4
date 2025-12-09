import { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./LoginForm.module.css";

export default function LoginForm() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [passwordd, setPassword] = useState("");
    const [showPass, setShowPass] = useState(false);
    const [error, setError] = useState("");

    const BASE_URL = import.meta.env.VITE_API_BASE;
    const GOOGLE_URL = `${BASE_URL}/oauth2/authorization/google`;

    const userLogin = {
        username: email,
        password: passwordd
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await fetch(`${BASE_URL}/auth/login`, {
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
                } catch (_) {}

                setError(errorMessage);
                return;
            } else {
                setError("");
                navigate("/home");
            }
        } catch (err) {}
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

                <div className={styles.passWrapper}>
                    <input
                        type={showPass ? "text" : "password"}
                        className={`${styles.password} ${styles.input}`}
                        placeholder="Contraseña"
                        value={passwordd}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <button
                        type="button"
                        className={styles.togglePass}
                        onClick={() => setShowPass(!showPass)}
                    >
                        {showPass ? (
                            <svg viewBox="0 0 24 24" fill="none">
                                <path d="M3 3l18 18" strokeWidth="2" strokeLinecap="round"/>
                                <path
                                    d="M10.58 10.58A3 3 0 0 0 12 15a3 3 0 0 0 3-3 3 3 0 0 0-.42-1.58M9.88 4.13A10.94 10.94 0 0 1 12 4c5 0 9.27 3.11 11 7.5-.61 1.54-1.64 2.91-2.96 3.99M6.24 6.24A11 11 0 0 0 1 11.5c.74 1.87 2.08 3.51 3.78 4.74A11 11 0 0 0 12 19c1.5 0 2.94-.26 4.27-.74"
                                    strokeWidth="2" strokeLinecap="round"/>
                            </svg>
                        ) : (
                            <svg viewBox="0 0 24 24" fill="none">
                                <path
                                    d="M1 12C2.73 7.61 7 4.5 12 4.5s9.27 3.11 11 7.5c-1.73 4.39-6 7.5-11 7.5S2.73 16.39 1 12Z"
                                    strokeWidth="2" strokeLinecap="round"/>
                                <circle cx="12" cy="12" r="3" strokeWidth="2"/>
                            </svg>
                        )}
                    </button>

                </div>

                <button className={styles.button} type="submit">Ingresar</button>
                {error && <p style={{color: "red"}}>{error}</p>}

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
                            navigate("/");
                        }}
                        href="#"
                    >
                        Regresar
                    </a>
                    <a href={GOOGLE_URL}><img className={styles.googlelogin} src="Google__G__logo.svg.png" /></a>
                </div>
            </form>
        </div>
    );
}
