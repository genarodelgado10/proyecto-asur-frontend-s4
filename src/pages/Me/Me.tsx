import styles from "./Me.module.css"
import { useEffect, useState} from "react";
import type { Usuario } from "@/types/UsuarioResponse";
import { obtainUserAuth } from "@/api/authService";
import Navbar from "@/components/Navbar";
import type { PaisResponse } from "@/types/PaisResponse";
import type { DepartamentoResponse } from "@/types/DepartamentoResponse";
import type { CiudadResponse } from "@/types/CiudadResponse";
export default function Me(){
    const [user, setUser] = useState<Usuario | null>(null);
    const [pais, setPais] = useState<PaisResponse | null>(null);
    const [departamento, setDepartamento] = useState<DepartamentoResponse | null>(null);
    const [ciudad, setCiudad] = useState<CiudadResponse | null>(null);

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
                        console.log(user);
                    const res = await fetch(`http://localhost:8080/pais/obtener/${id}`,{
                        method: "GET",
                    });
                    if(!res.ok){
                        return null;
                    }
                    const data: PaisResponse = await res.json();
                    setPais(data); 
                }

                const fetchDepartamento = async (id: number) => {
                    const res = await fetch(`http://localhost:8080/departamento/obtener/${id}`,{
                        method: "GET",
                    });
                    if(!res.ok){
                        return null;
                    }
                    const data: DepartamentoResponse = await res.json();
                    setDepartamento(data); 
                }
                    fetchPais(user.idPais);    
                    fetchDepartamento(user.idDepartamento);
                    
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
        <div className={styles.div}>
            <h2>Información sobre el usuario</h2>

            <div className={styles.data}>
            <div className={styles.izq}>
                <p>Nombre completo</p>
                <div className={styles.fila}>
                    <p>{nombreCompleto}</p>
                </div>

            <p>Documento</p>
            <div className={styles.fila}>
                <p>{user?.tipoDocumento} : {user?.documento}</p>
            </div>

            <p>Fecha de Nacimiento</p>
            <div className={styles.fila}>
                <p>{user?.fechaNacimiento}</p>
            </div>

            <p>Correo</p>
            <div className={styles.fila}>
                <p>{user?.correo}</p>
            </div>

            <p>Tipo de usuario</p>
            <div className={styles.fila}>
                <p>{tipoDeUsuario()}</p>
            </div>
            </div>
            <div className={styles.der}>
                <p>País</p>
            <div className={styles.fila}>
                <p>{pais?.nombre}</p>
            </div>
            
            <p>Departamento</p>
            <div className={styles.fila}></div>

            <p>Ciudad</p>
            <div className={styles.fila}></div>

            <p>Direccion</p>
            <div className={styles.fila}></div>

            <p>Codigo Postal</p>
            <div className={styles.fila}></div>
        </div>
    </div>

            
            
            

            
        </div>
        </>
    );
}