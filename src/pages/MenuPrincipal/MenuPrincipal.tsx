import { useEffect, useState } from "react";
import styles from "./MenuPrincipal.module.css";
import Navbar from '@/components/Navbar';
import type { Usuario } from "@/types/UsuarioResponse";
import { obtainUserAuth } from "@/api/authService";
import type { UserDashboard } from "@/types/UserDashboard";
import type { ActividadDashboard } from "@/types/ActividadDashboard";
import type { EspacioDashboard } from "@/types/EspacioDashboard";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
const BASE_URL = import.meta.env.VITE_API_BASE;

export default function MenuPrincipal() {
  const [user, setUser] = useState<Usuario | null>();
  const [userDashboard, setUserDashboard] = useState<UserDashboard | null>();
  const [actividadDashboard, setActividadDashboard] = useState<ActividadDashboard | null>();
  const [espacioDashboard, setEspacioDashboard] = useState<EspacioDashboard | null>();
  const navigate = useNavigate();
  const [loadingUser, setLoadingUser] = useState(true);
      const tienePermiso = () => {
        return user?.tipoUsuario === "ADMIN" || user?.tipoUsuario === "AUXILIAR_ADMINISTRATIVO";
    }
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
              const fetchActividadDashboard = async () => {
                const res = await fetch(`${BASE_URL}/dashboard/actividades`, {credentials: "include"});
                const data = await res.json();
                setActividadDashboard(data);
              }
              const fetchEspacioDashboard = async () => {
                const res = await fetch(`${BASE_URL}/dashboard/espacios`, {credentials: "include"});
                const data = await res.json();
                setEspacioDashboard(data);
              }

          useEffect(() => {
            const fetchUser = async () => {
              try {
                const usuario = await obtainUserAuth();
                setUser(usuario);
              } catch {
                setUser(null);
              } finally {
                setLoadingUser(false);
              }
            };
  
            fetchEspacioDashboard();
            fetchActividadDashboard();
            fetchUserDashboard();
            fetchUser();
          }, []);
  if (loadingUser) {
  return <></> 
  }

  return (
    <>
        <Navbar/>
        {tienePermiso() ? (
          <>
          <motion.div className={styles.pagina}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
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
                  <button onClick={() => {navigate("/user/list")}} className={styles.btn}>Listado de usuarios</button>
                  <button onClick={() => {navigate("/register")}} className={styles.btn}>Crear usuario</button>
                </div>
                
              </div>
              <div className={styles.actividades}>
                <h2 className={styles.h2}>Actividades</h2>
                <div className={styles.datos}>
                  <div className={styles.datosIzq}>
                  <div className={`${styles.dato} ${styles.registrados}`}><p className={styles.texto}>Registradas</p><p className={styles.numero}>{actividadDashboard?.total}</p></div>
                  <div className={`${styles.dato} ${styles.activos}`}> <p className={styles.texto}>Activas</p><p className={styles.numero}>{actividadDashboard?.activas}</p></div>
                  <div className={`${styles.dato} ${styles.inactivos}`}> <p className={styles.texto}>Inactivas</p><p className={styles.numero}>{actividadDashboard?.inactivas}</p></div>
                  
                  </div>
                  <div className={styles.datosDer}>
                  <div className={`${styles.dato} ${styles.registrados}`}> <p className={styles.texto}>Inscripciones registradas</p><p className={styles.numero}>{actividadDashboard?.totalInscripciones}</p></div>
                  <div className={`${styles.dato}  ${styles.activos}`}> <p className={styles.texto}>Inscripciones activas</p><p className={styles.numero}>{actividadDashboard?.inscripcionesActivas}</p></div>
                  <div className={`${styles.dato} ${styles.inactivos}`}> <p className={styles.texto}>Inscripciones canceladas</p><p className={styles.numero}>{actividadDashboard?.inscripcionesCanceladas}</p></div>

                  </div>
                  
                </div>
                <div className={styles.buttons}>
                  <button onClick={() => {navigate("/activity/list")}} className={styles.btn}>Listado de actividades</button>
                  <button onClick={() => {navigate("/activity/inscription/list")}} className={styles.btn}>Listado de inscripciones</button>
                </div>
              </div>
            </div>
            <div className={styles.der}>
              <div className={styles.info}>
                <h2 className={styles.h2}>Información del usuario</h2>
                <div className={styles.datos}>
                  <div className={styles.datosIzq}>
                  <div className={`${styles.dato} ${styles.registrados}`}><p className={styles.texto}>{nombreCompleto}</p></div>
                  <div className={`${styles.dato} ${styles.registrados}`}><p className={styles.texto}>{tipoDeUsuario()}</p></div>
                  </div>
                  <div className={styles.datosDer}>
                  <div className={`${styles.dato} ${styles.registrados}`}><p className={styles.texto}>{user?.correo}</p></div>
                  <div className={`${styles.dato} ${styles.registrados}`}><p className={styles.texto}>{user?.tipoDocumento} </p><p className={styles.numero}>{user?.documento}</p></div>
                  </div>
                </div>
                <div className={styles.buttons}>
                  <button onClick={() => {navigate("/user/info")}} className={styles.btn}>Mis datos</button>
                </div>
              </div>
              <div className={styles.espacios}>
                <h2 className={styles.h2}>Espacios</h2>
                <div className={styles.datos}>
                  <div className={styles.datosIzq}>
                  <div className={`${styles.dato} ${styles.registrados}`}><p className={styles.texto}>Registrados</p><p className={styles.numero}>{espacioDashboard?.total}</p></div>
                  <div className={`${styles.dato} ${styles.activos}`}><p className={styles.texto}>Activos</p><p className={styles.numero}>{espacioDashboard?.activos}</p></div>
                  <div className={`${styles.dato} ${styles.inactivos}`}><p className={styles.texto}>Inactivos</p><p className={styles.numero}>{espacioDashboard?.inactivos}</p></div>
                  </div>
                  <div className={styles.datosDer}>
                  <div className={`${styles.dato} ${styles.registrados}`}><p className={styles.texto}>Reservas registradas</p><p className={styles.numero}>{espacioDashboard?.reservasTotales}</p></div>
                  <div className={`${styles.dato} ${styles.activos}`}><p className={styles.texto}>Reservas activas</p><p className={styles.numero}>{espacioDashboard?.reservasActivas}</p></div>
                  <div className={`${styles.dato} ${styles.inactivos}`}><p className={styles.texto}>Reservas inactivas</p><p className={styles.numero}>{espacioDashboard?.reservasInactivas}</p></div>
                  </div>
                </div>
                <div className={styles.buttons}>
                  <button onClick={() => {navigate("/spaces/list")}} className={styles.btn}>Listado de espacios</button>
                  <button onClick={() => {navigate("/spaces/reservations")}} className={styles.btn}>Listado de reservas</button>
                </div>
              </div>
            </div>
        </motion.div>
          </>
        ):(
          <>
          <motion.div className={styles.page}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}>
                <main className={styles.hero}>

                    <div className={styles.sideLeft}>
                        <h3 className={styles.sideTitle}>Nuestra misión</h3>
                        <p className={styles.sideText}>
                            Promover la inclusión, fortalecer la identidad sorda y defender la Lengua de Señas Uruguaya.
                        </p>

                        <h3 className={styles.sideTitle}>Visión</h3>
                        <p className={styles.sideText}>
                            Ser referente nacional en cultura, educación y derechos de la comunidad sorda.
                        </p>

                        <h3 className={styles.sideTitle}>Valores</h3>
                        <p className={styles.sideText}>
                            Identidad, comunidad, accesibilidad, cooperación y respeto.
                        </p>
                    </div>

                    <div className={styles.heroContainer}>
                        <div className={styles.blendBg}></div>

                        <div className={styles.heroContent}>
                            <img src="/asur.png" alt="Logo ASUR" className={styles.logoHero}/>

                            <h1 className={styles.title}>ASUR</h1>
                            <h2 className={styles.subtitle}>Asociación de Sordos del Uruguay</h2>

                            <p className={styles.description}>
                                Fundada el <strong>5 de mayo de 1928</strong>, ASUR es la institución social más antigua
                                de la comunidad sorda uruguaya. Promueve la inclusión, la cultura y la Lengua de Señas
                                Uruguaya (LSU), fortaleciendo los derechos y la identidad de las personas sordas.
                            </p>

                            <div className={styles.socialButtons}>
                                <a href="https://www.facebook.com/asur1928" target="_blank"
                                   className={styles.socialBtnFb}>
                                    Facebook
                                </a>

                                <a href="https://www.instagram.com/asur1928/" target="_blank"
                                   className={styles.socialBtnIg}>
                                    Instagram
                                </a>
                            </div>

                        </div>
                    </div>

                    <div className={styles.sideRight}>
                        <h3 className={styles.sideTitle}>Actividades</h3>
                        <p className={styles.sideText}>
                            Talleres, encuentros culturales, cursos de LSU y eventos deportivos.
                        </p>

                        <h3 className={styles.sideTitle}>Comunidad</h3>
                        <p className={styles.sideText}>
                            Una red activa de personas sordas, familias e intérpretes.
                        </p>

                        <h3 className={styles.sideTitle}>Cultura Sorda</h3>
                        <p className={styles.sideText}>
                            Tradiciones, identidad y patrimonio visual-lingüístico único.
                        </p>
                    </div>

                </main>
            </motion.div>
          </>
        )}
        
    </>
    
  );
}