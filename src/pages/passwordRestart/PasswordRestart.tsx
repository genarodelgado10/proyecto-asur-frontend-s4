import {useState} from "react";
import {useNavigate} from "react-router-dom";
import "./PasswordRestart.css";

export default function PasswordRestart(){
    const navigate = useNavigate();
    const [email, setEmail] = useState("");

    const reset = {
        correo : email
    }
    const handleSubmit = async (e: React.FormEvent)=>{
        e.preventDefault();
        try{
            const response = await fetch("http://localhost:8080/password-reset/crear-token", {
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
            <h2>Ingresa tu correo para restablecer tu contraseña</h2>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Correo" value={email} onChange={(e) => setEmail(e.target.value)} required ></input>
                <div className="buttonRow">
                    <button type="submit" className="">Ingresar</button>
                    <button type="button" onClick={handleReturn} id="return">Volver</button>
                </div>
            </form>
        </>
    );
}