import styles from "./Me.module.css"
import { useEffect, useState} from "react";
import type { Usuario } from "@/types/UsuarioResponse";
import { obtainUserAuth } from "@/api/authService";
import Navbar from "@/components/Navbar";
import type { PaisResponse } from "@/types/PaisResponse";
import type { DepartamentoResponse } from "@/types/DepartamentoResponse";
import type { CiudadResponse } from "@/types/CiudadResponse";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
export default function Me(){
    const [user, setUser] = useState<Usuario | null>(null);
    const [pais, setPais] = useState<PaisResponse | null>(null);
    const [departamento, setDepartamento] = useState<DepartamentoResponse | null>(null);
    const [ciudad, setCiudad] = useState<CiudadResponse | null>(null);
    const navigate = useNavigate();

    const BASE_URL = import.meta.env.VITE_API_BASE;

    const handleModificar = () => {
        navigate("/user/data")
    }
    const handleVolver = () => {
        navigate(-1);
    }
    useEffect(() => {
                const fetchUser = async () => {
                  try {
                    const usuario = await obtainUserAuth();
                    setUser(usuario);
                  } catch {
                    setUser(null);
                  }
                };
                fetchUser();
                }, []);
                useEffect(() => {
                    if(!user){
                        return;
                    }
                    const fetchPais = async (id: number) => {
                    const res = await fetch(`${BASE_URL}/pais/obtener/${id}`,{
                        method: "GET",
                    });
                    if(!res.ok){
                        return null;
                    }
                    const data: PaisResponse = await res.json();
                    setPais(data); 
                }

                const fetchDepartamento = async (id: number) => {
                    const res = await fetch(`${BASE_URL}/departamento/obtener/${id}`,{
                        method: "GET",
                    });
                    if(!res.ok){
                        return null;
                    }
                    const data: DepartamentoResponse = await res.json();
                    setDepartamento(data); 
                }
                const fetchCiudad = async (id: number) => {
                    const res= await fetch(`${BASE_URL}/ciudad/obtener/${id}`, {
                        method: "GET",
                    });
                    if(!res.ok){
                        return null;
                    }
                    const data: CiudadResponse = await res.json();
                    setCiudad(data);
                }
                    fetchCiudad(user.id_ciudad);
                    fetchPais(user.id_pais);    
                    fetchDepartamento(user.id_departamento);
                    
                },[user]);

                
              
              const nombreCompleto = [user?.priNombre, user?.priApellido, user?.segNombre, user?.segApellido].filter(Boolean).join(" ");
              const tipoDeUsuario = () => {
                if(user){
                    if(user.tipoUsuario == "SOCIO"){
                        return "Socio";
                    } else if(user.tipoUsuario == "ADMIN"){
                        return "Administrador";
                    } else if(user.tipoUsuario == "NO_SOCIO"){
                        return "No Socio";
                    } else if(user.tipoUsuario == "AUXILIAR_ADMINISTRATIVO"){
                        return "Auxiliar Administrativo";
                    }
                }else{
                    return "NONE";
                }
              }

    return (
        <>
        <Navbar/>
        <motion.div className={styles.div}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
            <h2>Información sobre el usuario</h2>

            <div className={styles.data}>
            <div className={styles.izq}>
                <p className={styles.p}>Nombre completo</p>
                <div className={styles.fila}>
                    <p className={styles.info}>{nombreCompleto}</p>
                </div>

            <p className={styles.p}>Documento</p>
            <div className={styles.fila}>
                <p className={styles.info}>{user?.tipoDocumento} : {user?.documento}</p>
            </div>

            <p className={styles.p}>Fecha de Nacimiento</p>
            <div className={styles.fila}>
                <p className={styles.info}>{user?.fechaNacimiento}</p>
            </div>

            <p className={styles.p}>Correo</p>
            <div className={styles.fila}>
                <p className={styles.info}>{user?.correo}</p>
            </div>

            <p className={styles.p}>Tipo de usuario</p>
            <div className={styles.fila}>
                <p className={styles.info}>{tipoDeUsuario()}</p>
            </div>
            </div>
            <div className={styles.der}>
                <p className={styles.p}>País</p>
            <div className={styles.fila}>
                <p className={styles.info}>{pais?.nombre}</p>
            </div>
            
            <p className={styles.p}>Departamento</p>
            <div className={styles.fila}>
                <p className={styles.info}>{departamento?.nombre}</p>
            </div>

            <p className={styles.p}>Ciudad</p>
            <div className={styles.fila}>
                <p className={styles.info}>{ciudad?.nombre}</p>
            </div>

            <p className={styles.p}>Dirección</p>
            <div className={styles.fila}>
                <p className={styles.info}>{user?.calle} | {user?.nroPuerta}</p>
            </div>

            <p className={styles.p}>Código Postal</p>
            <div className={styles.fila}>
                <p className={styles.info}>{user?.codPostal}</p>
            </div>
            
        </div>
        
    </div>
            <div className={styles.botones}>
                <button onClick={handleModificar} className={styles.modificar}>Modificar</button>
                <button onClick={handleVolver} className={styles.volver}>Volver</button>
            </div>  
        </motion.div>
        </>
    );
}