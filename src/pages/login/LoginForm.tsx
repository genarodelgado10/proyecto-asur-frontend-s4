import {useState} from "react";
import {useNavigate} from "react-router-dom";

import "./LoginForm.css"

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
    <form onSubmit={handleSubmit} className="login-form">
        <input type="text" className="user" placeholder="Correo" value={email} onChange={(e) => setEmail(e.target.value)} required></input>
        <input type="password" className="password" placeholder="Contraseña" value={passwordd} onChange={(e) => setPassword(e.target.value)} required></input>
        <button type="submit">Ingresar</button>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <a href="/reset"><p>¿Has olvidado tu contraseña?</p></a>
        <a href="/register"><p>Crear usuario</p></a>
    </form>
    )
}