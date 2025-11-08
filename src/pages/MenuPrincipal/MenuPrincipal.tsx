<<<<<<< HEAD
=======

import { useState, useEffect, useRef } from "react";
>>>>>>> 973d9001cc9bd6e16aefd4e9cb4dc1be767c35fa
import { useNavigate } from "react-router-dom";
import styles from "./MenuPrincipal.module.css";

import { obtainUserAuth, isUserAuth } from "/api/authService.ts";
import type { Usuario } from "/types/UsuarioResponse";

export default function MenuPrincipal() {
<<<<<<< HEAD
  const navigate = useNavigate();

=======
 
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  
  const [user, setUser] = useState<Usuario | null>(null);
  const [validar, setValidar] = useState<boolean | null>(null);

  
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 900 && open) setOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open]);

  
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!open) return;
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [open]);

>>>>>>> 973d9001cc9bd6e16aefd4e9cb4dc1be767c35fa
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
    if (validar === false) {
      navigate("/login");
    }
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
            <img src="/android-chrome-512x512.png" alt="Logo ASUR" className={styles.logo} />
          </a>

<<<<<<< HEAD
          <button
            className={styles.login}
            type="button"
            onClick={() => goTo("/login")}
          >
            Login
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
=======
          <nav className={styles.nav} aria-label="Principal">
            <a href="#" onClick={(e) => { e.preventDefault(); goTo("/home"); }}>Inicio</a>
            <a href="#" onClick={(e) => { e.preventDefault(); goTo("/usuarios"); }}>Usuarios</a>
            <a href="#" onClick={(e) => { e.preventDefault(); goTo("/perfiles"); }}>Perfiles</a>
            <a href="#" onClick={(e) => { e.preventDefault(); goTo("/funcionalidades"); }}>Funcionalidades</a>
            <a href="#" onClick={(e) => { e.preventDefault(); goTo("/actividades"); }}>Actividades</a>
            <a href="#" onClick={(e) => { e.preventDefault(); goTo("/auditoria"); }}>Auditoría</a>
            <a href="#" onClick={(e) => { e.preventDefault(); goTo("/espacios"); }}>Espacios</a>
          </nav>

          <button className={styles.login} onClick={() => goTo("/login")}>
            {user ? `Salir (${user.priNombre})` : "Login"}
          </button>

          <button
            aria-label="Abrir menú"
            className={styles.burger}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>

        <div
          id="mobile-menu"
          ref={menuRef}
          className={`${styles.mobileMenu} ${open ? styles.mobileMenuOpen : ""}`}
        >
          <a href="#" onClick={(e) => { e.preventDefault(); goTo("/"); }}>Inicio</a>
          <a href="#" onClick={(e) => { e.preventDefault(); goTo("/usuarios"); }}>Usuarios</a>
          <a href="#" onClick={(e) => { e.preventDefault(); goTo("/perfiles"); }}>Perfiles</a>
          <a href="#" onClick={(e) => { e.preventDefault(); goTo("/funcionalidades"); }}>Funcionalidades</a>
          <a href="#" onClick={(e) => { e.preventDefault(); goTo("/actividades"); }}>Actividades</a>
          <a href="#" onClick={(e) => { e.preventDefault(); goTo("/auditoria"); }}>Auditoría</a>
          <a href="#" onClick={(e) => { e.preventDefault(); goTo("/espacios"); }}>Espacios</a>
          <button className={styles.loginMobile} onClick={() => goTo("/login")}>
            {user ? `Salir (${user.priNombre})` : "Login"}
          </button>
>>>>>>> 973d9001cc9bd6e16aefd4e9cb4dc1be767c35fa
        </div>
      </header>

      <main className={styles.hero}>
        <div className={styles.card}>
          {/* Imagen central */}
          <img src="/asur.png" alt="Asociación de Sordos del Uruguay" className={styles.heroImg} />
          {/* Estado de auth (mantengo lo de develop, pero integrado) */}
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
