import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { obtainUserAuth, logout } from "@/api/authService";
import styles from "./Navbar.module.css";
import type { Usuario } from "@/types/UsuarioResponse";

const getUserInitial = (user: Usuario | null) => {
    if (!user) return "";
    if (user.priNombre && user.priNombre.length > 0) {
        return user.priNombre.charAt(0).toUpperCase();
    }
    if (user.priApellido && user.priApellido.length > 0) {
        return user.priApellido.charAt(0).toUpperCase();
    }
    if (user.correo && user.correo.length > 0) {
        return user.correo.charAt(0).toUpperCase();
    }
    return "";
};

const getAvatarColor = (user: Usuario | null) => {
    if (!user) return "#2563EB";
    const base = user.correo || `${user.priNombre}${user.priApellido}`;
    const colors = [
        "#2563EB",
        "#EC4899",
        "#F97316",
        "#22C55E",
        "#8B5CF6",
        "#06B6D4",
        "#F59E0B",
        "#10B981"
    ];
    let hash = 0;
    for (let i = 0; i < base.length; i++) {
        hash = base.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % colors.length;
    return colors[index];
};

export default function Navbar() {
    const [user, setUser] = useState<Usuario | null>(null);
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const navigate = useNavigate();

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

        fetchUser();
    }, []);

    const handleCerrar = async () => {
        await logout();
        navigate("/login");
    };

    const handleUser = () => {
        navigate("/user/info");
    };

    return (
        <>
            <header className={styles.headerNav}>
                <div className={styles.navContainer}>
                    <div className={styles.logoNav}>
                        <img
                            src="/android-chrome-512x512.png"
                            onClick={() => goTo("/")}
                        />
                    </div>

                    <nav className={styles.navCenter}>
                        {user?.tipoUsuario == "ADMIN" ? (
                            <>
                                <a
                                    onClick={(e) => {
                                        e.preventDefault();
                                        goTo("/home");
                                    }}
                                    className={styles.a}
                                >
                                    Inicio
                                </a>
                                <a
                                    onClick={(e) => {
                                        e.preventDefault();
                                        goTo("/user/list");
                                    }}
                                    className={styles.a}
                                >
                                    Usuario
                                </a>
                                <a
                                    onClick={(e) => {
                                        e.preventDefault();
                                        goTo("/activity");
                                    }}
                                    className={styles.a}
                                >
                                    Actividad
                                </a>
                                <a
                                    onClick={(e) => {
                                        e.preventDefault();
                                        goTo("/spaces/menu");
                                    }}
                                    className={styles.a}
                                >
                                    Espacios
                                </a>
                                <a
                                    onClick={(e) => {
                                        e.preventDefault();
                                        goTo("/profiles");
                                    }}
                                    className={styles.a}
                                >
                                    Perfiles
                                </a>
                                <a
                                    onClick={(e) => {
                                        e.preventDefault();
                                        goTo("/functionalities");
                                    }}
                                    className={styles.a}
                                >
                                    Funcionalidades
                                </a>
                                <a
                                    onClick={(e) => {
                                        e.preventDefault();
                                        goTo("/audit");
                                    }}
                                    className={styles.a}
                                >
                                    Auditoría
                                </a>
                            </>
                        ) : (
                            <></>
                        )}
                        {user?.tipoUsuario == "AUXILIAR_ADMINISTRATIVO" ? (
                            <>
                                <a
                                    onClick={(e) => {
                                        e.preventDefault();
                                        goTo("/home");
                                    }}
                                    className={styles.a}
                                >
                                    Inicio
                                </a>
                                <a
                                    onClick={(e) => {
                                        e.preventDefault();
                                        goTo("/user/list");
                                    }}
                                    className={styles.a}
                                >
                                    Usuario
                                </a>
                                <a
                                    onClick={(e) => {
                                        e.preventDefault();
                                        goTo("/activity");
                                    }}
                                    className={styles.a}
                                >
                                    Actividad
                                </a>
                                <a
                                    onClick={(e) => {
                                        e.preventDefault();
                                        goTo("/spaces/menu");
                                    }}
                                    className={styles.a}
                                >
                                    Espacios
                                </a>
                            </>
                        ) : (
                            <></>
                        )}
                        {user?.tipoUsuario == "SOCIO" ? (
                            <>
                                <a
                                    onClick={(e) => {
                                        e.preventDefault();
                                        goTo("/home");
                                    }}
                                    className={styles.a}
                                >
                                    Inicio
                                </a>
                                <a
                                    onClick={(e) => {
                                        e.preventDefault();
                                        goTo("/user/data");
                                    }}
                                    className={styles.a}
                                >
                                    Usuario
                                </a>
                                <a
                                    onClick={(e) => {
                                        e.preventDefault();
                                        goTo("/activity");
                                    }}
                                    className={styles.a}
                                >
                                    Actividad
                                </a>
                                <a
                                    onClick={(e) => {
                                        e.preventDefault();
                                        goTo("/spaces/menu");
                                    }}
                                    className={styles.a}
                                >
                                    Espacios
                                </a>
                            </>
                        ) : (
                            <></>
                        )}
                        {user?.tipoUsuario == "NO_SOCIO" ? (
                            <>
                                <a
                                    onClick={(e) => {
                                        e.preventDefault();
                                        goTo("/home");
                                    }}
                                    className={styles.a}
                                >
                                    Inicio
                                </a>
                                <a
                                    onClick={(e) => {
                                        e.preventDefault();
                                        goTo("/user/data");
                                    }}
                                    className={styles.a}
                                >
                                    Usuario
                                </a>
                                <a
                                    onClick={(e) => {
                                        e.preventDefault();
                                        goTo("/activity");
                                    }}
                                    className={styles.a}
                                >
                                    Actividad
                                </a>
                                <a
                                    onClick={(e) => {
                                        e.preventDefault();
                                        goTo("/spaces/menu");
                                    }}
                                    className={styles.a}
                                >
                                    Espacios
                                </a>
                            </>
                        ) : (
                            <></>
                        )}
                    </nav>

                    <div className={styles.userNav}>
                        {user ? (
                            <div className={styles.userMenu}>
                                <button
                                    type="button"
                                    className={styles.avatarButton}
                                    onClick={() => setIsUserMenuOpen((prev) => !prev)}
                                >
                                    <div
                                        className={styles.avatarCircle}
                                        style={{ backgroundColor: getAvatarColor(user) }}
                                    >
                                        {getUserInitial(user)}
                                    </div>
                                </button>
                                {isUserMenuOpen && (
                                    <div className={styles.userDropdown}>

                                        <div className={styles.userDropdownHeader}>
                                            <span className={styles.userDropdownName}>
                                            {user?.priNombre} {user?.priApellido}
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            className={styles.userDropdownItem}
                                            onClick={() => {
                                                setIsUserMenuOpen(false);
                                                handleUser();
                                            }}
                                        >
                                            Mi perfil
                                        </button>
                                        <button
                                            type="button"
                                            className={styles.userDropdownItem}
                                            onClick={() => {
                                                setIsUserMenuOpen(false);
                                                setShowLogoutModal(true);
                                            }}
                                        >
                                            Cerrar sesión
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <a href="/login">Iniciar sesión</a>
                        )}
                    </div>
                </div>
            </header>
            {showLogoutModal && (
                <div className={styles.modaloverlay}>
                    <div className={styles.modal}>
                        <h3>¿Estas seguro de cerrar sesión?</h3>

                        <div className={styles.modalbuttons}>
                            <button
                                className={styles.cancelar}
                                onClick={() => setShowLogoutModal(false)}
                            >
                                Cancelar
                            </button>
                            <button className={styles.confirmar} onClick={handleCerrar}>
                                Confirmar
                            </button>
                        </div>
                    </div>
                </div>
            )}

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
