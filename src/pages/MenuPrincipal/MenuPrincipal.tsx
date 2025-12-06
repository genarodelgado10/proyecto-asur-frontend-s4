import { useEffect, useState } from "react";
import styles from "./MenuPrincipal.module.css";
import Navbar from '@/components/Navbar';
import type { Usuario } from "@/types/UsuarioResponse";
import { obtainUserAuth } from "@/api/authService";

export default function MenuPrincipal() {
  const [user, setUser] = useState<Usuario | null>();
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

  return (
    <>
        <Navbar/>
        <div className={styles.pagina}>
            <div className={styles.izq}>
              <div className={styles.usuarios}>
                <h2 className={styles.h2}>Usuarios</h2>
              </div>
              <div className={styles.actividades}>
                <h2 className={styles.h2}>Actividades</h2>
              </div>
            </div>
            <div className={styles.der}>
              <div className={styles.info}>
                <h2 className={styles.h2}>Info</h2>
                <div className={styles.data}>
                  <p>{nombreCompleto}</p>
                  <p>{tipoDeUsuario()}</p>
                  <p>{user?.correo}</p>
                  <p>{user?.tipoDocumento}: {user?.documento}</p>
                </div>
              </div>
              <div className={styles.espacios}>
                <h2 className={styles.h2}>Espacios</h2>
              </div>
            </div>
        </div>
    </>
    
  );
}
