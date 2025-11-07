import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./MenuPrincipal.module.css";

export default function MenuPrincipal() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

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

  const goTo = (path: string) => {
    navigate(path);
    setOpen(false);
  };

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
            Login
          </button>

          <button
            className={styles.burger}
            aria-label="Abrir menú"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className={open ? styles.burgerBarOpen : styles.burgerBar} />
            <span className={open ? styles.burgerBarOpen : styles.burgerBar} />
            <span className={open ? styles.burgerBarOpen : styles.burgerBar} />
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
            Login
          </button>
        </div>
      </header>

      <main className={styles.hero}>
        <div className={styles.card}>
          <img
            src="/asur.png"
            alt="Asociación de Sordos del Uruguay"
            className={styles.heroImg}
          />
        </div>
      </main>
    </div>
  );
}
