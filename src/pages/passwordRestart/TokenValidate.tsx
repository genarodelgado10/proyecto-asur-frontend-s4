import {useState} from "react";
import {useNavigate} from "react-router-dom";
import styles from "./PasswordRestart.module.css"

export default function TokenValidate(){
    const navigate = useNavigate();
    const [codigo, setCodigo] = useState("");
    const [contra, setContra] = useState("");
    const [contra2, setContra2] = useState("");
    const [error, setError] = useState("");

    const userPswReset = {
        token : codigo,
        password: contra
    };
    
    const handleSubmit = async (e: React.FormEvent)=>{
        e.preventDefault();
        setError("");
        if(contra == contra2){
            try{
            const response = await fetch("http://localhost:8080/password-reset/modificar", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(userPswReset)
            })
                if(response.ok){
                    navigate("/reset/end")
                } else {
                    setError("Ha surgido un error inesperado");
                }
            }catch(err){
            console.log(err);
            }
        } else {
            setError("Las contraseñas no coinciden");
        }
    }

    return(
        <>
        <img src="/android-chrome-512x512.png" id={styles.logo}/>
        <div className={styles.div}>
            <h2>Enviamos por correo el token de reinicio de contraseña</h2>
            <form onSubmit={handleSubmit}>
                <input className={styles.input} type="text" placeholder="Token" value={codigo} onChange={(e) => setCodigo(e.target.value)} required ></input>
                <input className={styles.input} id="primerapwd" type="password" placeholder="Nueva Contraseña" value={contra} onChange={(e) => setContra(e.target.value)} required ></input>
                <input className={styles.input} id="segundapwd" type="password" placeholder="Repetir contraseña" value={contra2} onChange={(e) => setContra2(e.target.value)} required></input>
                <p style={{ color: "red" }}>{error}</p>
                <button type="submit">Cambiar Contraseña</button>
            </form>
        </div>
        </>
        
    );
}