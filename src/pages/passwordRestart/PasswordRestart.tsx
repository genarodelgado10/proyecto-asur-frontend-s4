import {useState} from "react";
import {useNavigate} from "react-router-dom";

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


    return(
        <div>
            <h1>Reinicio de Contraseña</h1>
        <form onSubmit={handleSubmit}>
            <input type="text" placeholder="Correo" value={email} onChange={(e) => setEmail(e.target.value)} required ></input>
            <button type="submit">Ingresar</button>
        </form>
        </div> 
        
    );
}