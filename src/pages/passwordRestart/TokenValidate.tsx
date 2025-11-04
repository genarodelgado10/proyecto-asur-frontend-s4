import {useState} from "react";
import {useNavigate} from "react-router-dom";
export default function TokenValidate(){
    const navigate = useNavigate();
    const [codigo, setCodigo] = useState("");
    const [contra, setContra] = useState("");

    const userPswReset = {
        token : codigo,
        password: contra
    };
    
    const handleSubmit = async (e: React.FormEvent)=>{
        e.preventDefault();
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
            }
        }catch(err){
            console.log(err);
        }
    }

    return(
        <div>
            <h2>Enviamos por correo el token de reinicio de contraseña</h2>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Token" value={codigo} onChange={(e) => setCodigo(e.target.value)} required ></input>
                <input id="primerapwd" type="password" placeholder="Nueva Contraseña" value={contra} onChange={(e) => setContra(e.target.value)} required ></input>
                <input id="segundapwd" type="password" placeholder="Repetir contraseña" required></input>
                <button type="submit">Cambiar Contraseña</button>
            </form>
        </div>
    );
}