import { useNavigate } from "react-router-dom";
import styles from "./Navbar.module.css"
export default function Navbar(){
      const navigate = useNavigate();
      const goTo = (path: string) => {
        navigate(path);
        };
    return (
        <>
        <header className={styles.header}>
                <div className={styles.navContainer}>
                    <div className={styles.logo}>
                        <img src="android-chrome-512x512.png"/>
                    </div>

                    <nav className={styles.navCenter}>
                        <a onClick={(e) => { e.preventDefault(); goTo("/home");}} className={styles.a}>Inicio</a>
                        <a onClick={(e) => { e.preventDefault(); goTo("/usuarioslistado"); }} className={styles.a}>Usuario</a>
                        <a onClick={(e) => { e.preventDefault(); goTo("/actividad"); }} className={styles.a}>Actividad</a>
                        <a onClick={(e) => { e.preventDefault(); goTo("/spaces/menu"); }} className={styles.a}>Espacios</a>
                        <a onClick={(e) => { e.preventDefault(); goTo("/profiles"); }} className={styles.a}>Perfiles</a>
                        <a className={styles.a}>Funcionalidades</a>
                        <a className={styles.a}>Auditorias</a>
                    </nav>

                    <div className={styles.user}>
                        <span className={styles.username}>Nombre del usuario</span>
                    </div>

                </div>
        </header>


        {/* <header className={styles.header}>
            <div className={styles.navBar}>
            <nav className={styles.nav} aria-label="Navegación principal">
            <img
              src="/android-chrome-512x512.png"
              alt="Logo ASUR"
              className={styles.logo}
            />
            <a href="#" onClick={(e) => { e.preventDefault(); goTo("/home"); }}>Inicio</a>
            <a href="#" onClick={(e) => { e.preventDefault(); goTo("/usuarioslistado"); }}>Usuarios</a>
            <a href="#" onClick={(e) => { e.preventDefault(); goTo("/profiles"); }}>Perfiles</a>
            <a href="#" onClick={(e) => { e.preventDefault(); goTo("/funcionalidades"); }}>Funcionalidades</a>
            <a href="#" onClick={(e) => { e.preventDefault(); goTo("/actividades"); }}>Actividades</a>
            <a href="#" onClick={(e) => { e.preventDefault(); goTo("/auditoria"); }}>Auditoría</a>
            <a href="#" onClick={(e) => { e.preventDefault(); goTo("/spaces"); }}>Espacios</a>
          </nav>
          
          </div>
        </header> */}
            
        </>
    );
}