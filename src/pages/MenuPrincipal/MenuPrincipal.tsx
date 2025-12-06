import { useEffect, useState } from "react";
import styles from "./MenuPrincipal.module.css";
import Navbar from '@/components/Navbar';
import type { Usuario } from "@/types/UsuarioResponse";
import { obtainUserAuth } from "@/api/authService";
import type { UserDashboard } from "@/types/UserDashboard";
const BASE_URL = import.meta.env.VITE_API_BASE;

export default function MenuPrincipal() {
  const [user, setUser] = useState<Usuario | null>();
  const [userDashboard, setUserDashboard] = useState<UserDashboard | null>();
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
              const fetchUserDashboard = async () => {
                const res = await fetch(`${BASE_URL}/dashboard/usuarios`, {credentials: "include"});
                const data = await res.json();
                setUserDashboard(data);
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
      
            fetchUserDashboard();
            fetchUser();
          }, []);

  return (
    <>
        <Navbar/>
        <div className={styles.pagina}>
            <div className={styles.izq}>
              <div className={styles.usuarios}>
                <h2 className={styles.h2}>Usuarios</h2>
                <div className={styles.datos}>
                  <div className={styles.datosIzq}>
                    <div className={`${styles.dato} ${styles.registrados}`}><p className={styles.texto}>Registrados</p><p className={styles.numero}>{userDashboard?.total}</p></div>
                    <div className={`${styles.dato} ${styles.activos}`}><p className={styles.texto}>Activos</p><p className={styles.numero}>{userDashboard?.activados}</p></div>
                    <div className={`${styles.dato} ${styles.inactivos}`}><p className={styles.texto}>Inactivos</p><p className={styles.numero}>{userDashboard?.desactivados}</p></div>
                  </div>
                  <div className={styles.datosDer}>
                    <div className={`${styles.dato} ${styles.socios}`}><p className={styles.texto}>Socios</p><p className={styles.numero}>{userDashboard?.socios}</p></div>
                    <div className={`${styles.dato} ${styles.noSocios}`}><p className={styles.texto}>No socios</p><p className={styles.numero}>{userDashboard?.noSocios}</p></div>
                    <div className={`${styles.dato} ${styles.administrativos}`}><p className={styles.texto}>Auxiliares administrativos</p><p className={styles.numero}>{userDashboard?.auxiliares}</p></div>                  
                  </div>
                  
                </div>
                <div className={styles.buttons}>
                  <button className={styles.btn}>Listado</button>
                  <button className={styles.btn}>Crear usuario</button>
                </div>
                
              </div>
              <div className={styles.actividades}>
                <h2 className={styles.h2}>Actividades</h2>
                <div className={styles.datos}>

                </div>
                <div className={styles.buttons}>
                  <button className={styles.btn}>Listado</button>
                  <button className={styles.btn}>Crear Actividad</button>
                </div>
              </div>
            </div>
            <div className={styles.der}>
              <div className={styles.info}>
                <h2 className={styles.h2}>Info</h2>
                <div className={styles.datos}>
                  <p>{nombreCompleto}</p>
                  <p>{tipoDeUsuario()}</p>
                  <p>{user?.correo}</p>
                  <p>{user?.tipoDocumento}: {user?.documento}</p>
                </div>
                <div className={styles.buttons}>
                  <button className={styles.btn}>Mis datos</button>
                  <button className={styles.btn}>Cerrar sesion</button>
                </div>
              </div>
              <div className={styles.espacios}>
                <h2 className={styles.h2}>Espacios</h2>
                <div className={styles.datos}>

                </div>
                <div className={styles.buttons}>
                  <button className={styles.btn}>Listado</button>
                  <button className={styles.btn}>Crear Espacio</button>
                </div>
              </div>
            </div>
        </div>
    </>
    
  );
}
