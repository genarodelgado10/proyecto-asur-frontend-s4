import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./MenuPrincipal.module.css";

import { obtainUserAuth, isUserAuth } from "../../api/authService";
import type { Usuario } from "../../types/UsuarioResponse";

export default function MenuPrincipal() {
  const navigate = useNavigate();

  const [user, setUser] = useState<Usuario | null>(null);
  const [validar, setValidar] = useState<boolean | null>(null);

  const goTo = (path: string) => {
    navigate(path);
  };

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const usuario = await obtainUserAuth();
        setUser(usuario);
      } catch {
        setUser(null);
      }
    };

    const checkAuth = async () => {
      try {
        const isAuth = await isUserAuth();
        setValidar(isAuth);
      } catch {
        setValidar(false);
      }
    };

    fetchUser();
    checkAuth();
  }, []);


  useEffect(() => {
    if (validar === false) navigate("/login");
  }, [validar, navigate]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        
        <div className={styles.headerInner}>
          <a
            href="#"
            className={styles.brand}
            aria-label="Ir al inicio"
            onClick={(e) => {
              e.preventDefault();
              goTo("/home");
            }}
          >
            <img
              src="/android-chrome-512x512.png"
              alt="Logo ASUR"
              className={styles.logo}
            />
          </a>

          <button
            className={styles.login}
            type="button"
            onClick={() => goTo("/login")}
          >
            {user ? `Cerrar sesion (${user.priNombre})` : "Login"}
          </button>
        </div>

        
        <div className={styles.navBar}>
          <nav className={styles.nav} aria-label="Navegación principal">
            <a href="#" onClick={(e) => { e.preventDefault(); goTo("/home"); }}>Inicio</a>
            <a href="#" onClick={(e) => { e.preventDefault(); goTo("/usuarioslistado"); }}>Usuarios</a>
            <a href="#" onClick={(e) => { e.preventDefault(); goTo("/profiles"); }}>Perfiles</a>
            <a href="#" onClick={(e) => { e.preventDefault(); goTo("/funcionalidades"); }}>Funcionalidades</a>
            <a href="#" onClick={(e) => { e.preventDefault(); goTo("/actividades"); }}>Actividades</a>
            <a href="#" onClick={(e) => { e.preventDefault(); goTo("/auditoria"); }}>Auditoría</a>
            <a href="#" onClick={(e) => { e.preventDefault(); goTo("/spaces"); }}>Espacios</a>
          </nav>
        </div>
      </header>

      <main className={styles.hero}>
        <div className={styles.card}>
          <img
            src="/asur.png"
            alt="Asociación de Sordos del Uruguay"
            className={styles.heroImg}
          />

          <div className={styles.authState}>
            {validar === null ? (
              <p>Esperando...</p>
            ) : validar ? (
              <p>Usuario autenticado {user ? `— Bienvenido ${user.priNombre}` : ""}</p>
            ) : (
              <p>Usuario no autenticado</p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
