import {useState} from "react";
import {useNavigate} from "react-router-dom";
import styles from "./PasswordRestart.module.css"

export default function PasswordRestart(){
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    
    const BASE_URL = import.meta.env.VITE_API_BASE;

    const reset = {
        correo : email
    }
    const handleSubmit = async (e: React.FormEvent)=>{
        e.preventDefault();
        try{
            const response = await fetch(`${BASE_URL}/password-reset/crear-token`, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(reset)
            })
            if(response.ok){
                navigate("/reset/token");
            }
        }catch(err){
            console.log(err);
        }
    }
    const handleReturn = ()=>{
        navigate("/login");
    }


    return(
        <>
        <img src="/android-chrome-512x512.png" id="logo2"/>
        <div className={styles.div}>
        <h2>Ingresa tu correo para restablecer tu contraseña</h2>
            <form onSubmit={handleSubmit}>
                <input className={styles.input} type="text" placeholder="Correo" value={email} onChange={(e) => setEmail(e.target.value)} required ></input>
                <div className={styles.buttonRow}>
                    <button type="submit">Ingresar</button>
                    <button type="button" onClick={handleReturn} id="return">Volver</button>
                </div>
            </form>

        </div>
        </>
    );
}