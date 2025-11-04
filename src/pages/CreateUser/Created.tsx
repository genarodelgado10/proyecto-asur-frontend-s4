import {useNavigate} from "react-router-dom";
export default function Created(){
    const navigate = useNavigate();
    const handleReturn = ()=>{
        navigate("/login");
    }

    return(
        <>
        <h1>Usuario Registrado con exito!</h1>
        <button type="button" onClick={handleReturn} id="return">Volver</button>
        </>
    );
}