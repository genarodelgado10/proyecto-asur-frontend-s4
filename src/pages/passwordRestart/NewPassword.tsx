import { useNavigate } from "react-router-dom";
export default function NewPassword(){
    const navigate = useNavigate();
    const handleClick = ()=>{
        navigate("/login");
    }
    return(
        <div>
            <h1>Contraseña Actualizada con exito!</h1>
            <button onClick={handleClick}>Regresar</button>
        </div>
    );
}