import {useState, useEffect} from "react";
import styles from "./CreateUser.module.css";
import {useLocation, useNavigate} from "react-router-dom";
export default function CreateUser(){
    const navigate = useNavigate();
    const location = useLocation();
    const [error, setError] = useState("");
    const [priNom, setPriNom]= useState("");
    const [segNom, setSegNom]= useState("");
    const [priApe, setPriApe]= useState("");
    const [segApe, setSegApe]= useState("");
    const [tipDoc, setTipDoc]= useState("ERROR");
    const [doc, setDoc] = useState("");
    const [fechNac, setFechNac] = useState("");
    const [pais, setPais] = useState("");
    const [departamento, setDepartamento] = useState("");
    const [ciudad, setCiudad] = useState("");
    const [cal, setCal] = useState("");
    const [nroPuert, setNroPuert] = useState("");
    const [codPost, setCodPost] = useState("");
    const [tipousuario, setTipoUsuario] = useState("ERROR");
    const [email, setEmail] = useState("");
    const [contra, setContra] = useState("");
    
    useEffect(()=> {
        const params = new URLSearchParams(location.search);
        const emailFromUrl = params.get("email");
        if(emailFromUrl){
            setEmail(emailFromUrl);
    }
    },[location.search]);
    

    const usuario = {
        priNombre: priNom,
        segNombre: segNom,
        priApellido: priApe,
        segApellido: segApe,
        tipoDocumento: tipDoc,
        documento: doc,
        fechaNacimiento: fechNac,
        id_pais: pais,
        id_departamento: departamento,
        id_ciudad: ciudad,
        calle: cal,
        nroPuerta: nroPuert,
        codPostal: codPost,
        tipoUsuario: tipousuario,
        correo: email,
        password: contra
    }

    const handleReturn = ()=>{
        navigate(-1);
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        if(tipDoc === "ERROR"){
            setError("Tipo de documento erroneo");
        } else if(tipousuario === "ERROR"){
            setError("Tipo de usuario erroneo");
        } else {
        try{
            const response = await fetch("http://localhost:8080/usuarios/crear", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(usuario)
            });
            const data = await response.json();
            if(data.statusCode){
                setError(data.message);
            } else {
                setError("");
                navigate("/register/finish");
            }
        } catch(err){
            console.log(err);
            setError("Error inesperado");
        }
        }
        
    }

    return(
        <div className={styles.div}>
            <img src="/android-chrome-512x512.png" id={styles.logo}/>
            <h1 className={styles.h1}>Registro de Usuario</h1>
            <form onSubmit={handleSubmit}>
                <input className={styles.input} type="text" placeholder="Primer Nombre" value={priNom} onChange={(e) => setPriNom(e.target.value)} required></input>
                <input className={styles.input} type="text" placeholder="Segundo Nombre" value={segNom} onChange={(e) => setSegNom(e.target.value)} ></input>
                <input className={styles.input} type="text" placeholder="Primer Apellido" value={priApe} onChange={(e) => setPriApe(e.target.value)} required></input>
                <input className={styles.input} type="text" placeholder="Segundo Apellido" value={segApe} onChange={(e) => setSegApe(e.target.value)} required></input>

                <div id={styles.documento}>
                    <select id={styles.documentype} onChange={(e) => setTipDoc(e.target.value)}>
                        <option value="ERROR">Tipo de Documento</option>
                        <option value="CI">CI</option>
                        <option value="DNI">DNI</option>
                        <option value="PASAPORTE">Pasaporte</option>
                        <option value="OTRO">Otro</option>
                    </select>
                    <input className={styles.input} type="text" id={styles.nrodocumento} placeholder="Documento" value={doc} onChange={(e) => setDoc(e.target.value)} required></input>
                </div>

                <input className={styles.input} type="date" id={styles.fechaNac} value={fechNac} onChange={(e) => setFechNac(e.target.value)} ></input>
                <input className={styles.input} type="text" placeholder="Pais" value={pais} onChange={(e) => setPais(e.target.value)} required></input>
                <input className={styles.input} type="text" placeholder="Departamento" value={departamento} onChange={(e) => setDepartamento(e.target.value)} required></input>
                <input className={styles.input} type="text" placeholder="Ciudad" value={ciudad} onChange={(e) => setCiudad(e.target.value)} required></input>
                <input className={styles.input} type="text" placeholder="Calle" value={cal} onChange={(e) => setCal(e.target.value)} required></input>
                <input className={styles.input} type="text" placeholder="Numero de puerta" value={nroPuert} onChange={(e) => setNroPuert(e.target.value)} required></input>
                <input className={styles.input} type="text" placeholder="Codigo postal" value={codPost} onChange={(e) => setCodPost(e.target.value)} required></input>

                <select id={styles.tipousuario} onChange={(e) => setTipoUsuario(e.target.value)}>
                    <option value="ERROR">Tipo de usuario</option>
                    <option value="NO_SOCIO">No Socio</option>
                    <option value="SOCIO">Socio</option>
                </select>
                
                <input className={styles.input} type="email" placeholder="Correo" value={email} onChange={(e) => setEmail(e.target.value)} required></input>
                <input className={styles.input} type="password" placeholder="Contraseña" value={contra} onChange={(e) => setContra(e.target.value)} required></input>
                {error && <p style={{ color: "red" }}>{error}</p>}
                <div className={styles.buttonRow}>
                    <button type="submit" className="">Ingresar</button>
                    <button type="button" onClick={handleReturn} id="return">Volver</button>
                </div>
            </form>
        </div>
        
        
    );
}