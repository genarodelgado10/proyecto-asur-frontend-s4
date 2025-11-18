import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./MenuSpaces.module.css";
import Navbar from '@/components/Navbar';


import { obtainUserAuth, isUserAuth } from "@/api/authService";
import type { Usuario } from "@/types/UsuarioResponse";

type TipoUsuario = "Administrador" | "Auxiliar Administrativo" | "Socio" | "No Socio" | string;
type Rec = Record<string, unknown>;

export default function MenuEspacios() {
    const navigate = useNavigate();
    const logo = "/android-chrome-512x512.png";

    const [loading, setLoading] = useState(true);
    const [tipoUsuario, setTipoUsuario] = useState<TipoUsuario>("");

    useEffect(() => {
        let mounted = true;

        (async () => {
            try {
                const ok = await isUserAuth();
                if (!ok) { navigate("/login"); return; }

                const user: Usuario | null = await obtainUserAuth();
                if (!mounted) return;

                const tipoCrudo = extraerTipoUsuario(user);
                setTipoUsuario(normalizarTipo(tipoCrudo));
            } catch {
                navigate("/login");
            } finally {
                if (mounted) setLoading(false);
            }
        })();

        return () => { mounted = false; };
    }, [navigate]);

    function extraerTipoUsuario(user: Usuario | null): string {
        if (!user) return "";
        const u = user as unknown as Rec;

        const perfil = (u["perfil"] as Rec | undefined);
        const candidatos = [
            u["tipoUsuario"],
            u["tipo"],
            u["role"],
            perfil?.["nombre"],
        ];

        const primeroStr = candidatos.find((v) => typeof v === "string") as string | undefined;
        return primeroStr ?? "";
    }

    function normalizarTipo(raw: string): TipoUsuario {
        const v = String(raw || "").toLowerCase().trim();
        if (["admin", "administrador"].includes(v)) return "Administrador";
        if (["aux", "auxiliar", "auxiliar administrativo", "auxiliar_administrativo"].includes(v)) return "Auxiliar Administrativo";
        if (["socio"].includes(v)) return "Socio";
        if (["no socio", "no_socio", "nosocio"].includes(v)) return "No Socio";
        return raw || "Usuario";
    }

    const canAdminActions = tipoUsuario === "Administrador";

    if (loading) {
        return (
            <>
                <Navbar/>
                <div className={styles.page}>
                <div className={styles.card} style={{ textAlign: "center", padding: "3rem" }}>
                <div style={{ opacity: 0.7 }}>Cargando…</div>
                </div>
            </div>
            </>
            
        );
    }

    return (
        <>
        <Navbar/>
        <div className={styles.page}>
            <div className={styles.card}>
                <div className={styles.header}>
                    <button
                        className={styles.backBtn}
                        onClick={() => navigate("/home")}
                        aria-label="Volver"
                        title="Volver"
                    >
                        ‹
                    </button>

                    <img src={logo} alt="Logo ASUR" className={styles.logo} />
                    <span className={styles.role}>{tipoUsuario}</span>
                    
                </div>

                <h1 className={styles.title}>Gestión de Espacios</h1>
                <p className={styles.subtitle}>Elegí una opción</p>



                    {/* Solo Administrador */}
                    {canAdminActions && (
                        <button onClick={() => navigate("/spaces/create")} className={`${styles.button} ${styles.secondary}`}>
                            Ingresar espacio
                        </button>
                    )}

                    {/* Todos los Usuarios */}
                    <div className={styles.actions}>
                        <button
                            onClick={() => navigate("/spaces/reservations/create")}
                            className={`${styles.button} ${styles.secondary}`}
                        >
                            Reservar espacio
                        </button>

                        {/* Solo Administrador */}

                        <div className={styles.actions}>
                            {canAdminActions && (
                                <button onClick={() => navigate("/spaces/list")} className={`${styles.button} ${styles.secondary}`}>
                                    Listado de espacios
                                </button>
                            )}

                    <button onClick={() => navigate("/spaces/reservations")} className={`${styles.button} ${styles.secondary}`}>
                        Listado de reserva de espacios
                    </button>

                    {/* Solo Administrador */}
                    {canAdminActions && (
                        <button onClick={() => navigate("/spaces/reservations/report")} className={`${styles.button} ${styles.secondary}`}>
                            Reporte de reservas / cancelaciones
                        </button>
                    )}
                </div>
            </div>
        </div>
        </div>
        </>
        
    );
}
