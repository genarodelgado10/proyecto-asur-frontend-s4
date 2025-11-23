import {useState, useEffect} from "react";
import styles from "./CreateUser.module.css";
import {useLocation, useNavigate} from "react-router-dom";
import type { PaisResponse } from "@/types/PaisResponse";
import type { CiudadResponse } from "@/types/CiudadResponse";
import type { DepartamentoResponse } from "@/types/DepartamentoResponse";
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
    const [pais, setPais] = useState<number | "">(0);
    const [departamento, setDepartamento] = useState<number | "">(0);
    const [ciudad, setCiudad] = useState<number | "">(0);
    const [cal, setCal] = useState("");
    const [nroPuert, setNroPuert] = useState("");
    const [codPost, setCodPost] = useState("");
    const [tipousuario, setTipoUsuario] = useState("ERROR");
    const [email, setEmail] = useState("");
    const [contra, setContra] = useState("");

    const [paises, setPaises] = useState<PaisResponse[]>([]);
    const [ciudades, setCiudades] = useState<CiudadResponse[]>([]);
    const [departamentos, setDepartamentos] = useState<DepartamentoResponse[]>([]);
    
    const BASE_URL = import.meta.env.VITE_API_BASE;

    useEffect(()=> {
        const params = new URLSearchParams(location.search);
        const emailFromUrl = params.get("email");
        if(emailFromUrl){
            setEmail(emailFromUrl);
        }
    },[location.search],);
    useEffect(() => {
        fetch(`${BASE_URL}/pais/listar`, {
        method: "GET",
        headers:{
            "Content-type": "application/json",
        }
    }).then((res) => res.json())
        .then((data) => setPaises(data))
        .catch(console.error);

        fetch(`${BASE_URL}/departamento/listar`, {
            method: "GET",
            headers:{
                "Content-type": "application/json",
            }
        }).then((res) => res.json())
        .then((data) => setDepartamentos(data))
        .catch(console.error);

        fetch(`${BASE_URL}/ciudad/listar`, {
            method: "GET",
            headers:{
                "Content-type": "application/json",
            }
        }).then((res) => res.json())
        .then((data) => setCiudades(data))
        .catch(console.error);
}, []);

    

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
        } else if(pais == 0){
            setError("Pais erroneo")
        } else if(departamento == 0){
            setError("Departamento erroneo")
        } else if(ciudad == 0){
            setError("Ciudad erronea")
        } else {
        try{
            const response = await fetch(`${BASE_URL}/usuarios/crear`, {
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
                <select className={styles.select} value={pais} onChange={(e) => setPais(Number(e.target.value))}>
                    <option value="0">Selecciona un pais</option>
                    {paises.map((pais) => (
                        <option key={pais.id} value={pais.id}>
                            {pais.nombre}
                        </option>
                    ))}
                </select>
                <select className={styles.select} value={departamento} onChange={(e) => setDepartamento(Number(e.target.value))}>
                    <option value="0">Selecciona un departamento</option>
                    {departamentos.map((departamento) => (
                        <option key={departamento.id} value={departamento.id}>
                            {departamento.nombre}
                        </option>
                    ))}
                </select>
                <select className={styles.select} value={ciudad} onChange={(e) => setCiudad(Number(e.target.value))}>
                    <option value="0">Selecciona una ciudad</option>
                    {ciudades.map((ciudad) => (
                        <option key={ciudad.id} value={ciudad.id}>
                            {ciudad.nombre}
                        </option>
                    ))}
                </select>                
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