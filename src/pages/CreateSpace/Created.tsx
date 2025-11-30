import { useNavigate } from "react-router-dom";

export default function Created() {
    const navigate = useNavigate();

    const handleReturn = () => {
        navigate("/spaces/menu");
    };

    return (
        <>
            <h1>¡Espacio creado con éxito!</h1>
            <button type="button" onClick={handleReturn} id="return">
                Volver
            </button>
        </>
    );
}
