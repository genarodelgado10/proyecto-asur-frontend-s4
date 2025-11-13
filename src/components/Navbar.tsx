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
            <nav className={styles.navBar}>
                <div className={styles.navContainer}>
                    <button className={styles.burger}>
                    </button>
                    <div className={styles.logo}>
                        <img src="android-chrome-512x512.png"/>
                    </div>

                    <div className={styles.user}>
                        <span className={styles.username}>Nombre del usuario</span>
                    </div>

                    <div className={styles.navLinks}>
                        <a>Actividad</a>
                        <a>Proyectos</a>
                        <a>actividad</a>
                    </div>
                </div>
            </nav>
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