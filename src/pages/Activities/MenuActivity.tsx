import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./MenuActivity.module.css"; 
import Navbar from "@/components/Navbar";

const API_BASE = "http://localhost:8080";

export default function MenuActivity() {
  const navigate = useNavigate();
  const logo = "/android-chrome-512x512.png";

  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/getUser`, {
        credentials: "include",
      });

      const raw = await res.text();
      const data = JSON.parse(raw);

      setRole(data.tipoUsuario);
      setLoading(false);

    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  if (loading) return <p>Cargando...</p>;

  const isLimitedUser = role === "SOCIO" || role === "NO_SOCIO";

  return (
    <>
      <Navbar />
      <div className={styles.pageLarge}>
        <div className={styles.card}>
          <img src={logo} alt="Logo ASUR" className={styles.logo} />

          <h1 className={styles.title}>Menú de Actividades</h1>

          <div className={styles.actions}>

            {!isLimitedUser && (
              <>
                <button
                  className={styles.buttonSecondary}
                  onClick={() => navigate("/activity/create")}
                >
                  Crear actividad
                </button>

                <button
                  className={styles.buttonSecondary}
                  onClick={() => navigate("/activity/modify")}
                >
                  Modificar actividad
                </button>

                <button
                  className={styles.buttonSecondary}
                  onClick={() => navigate("/activity/inscription/list")}
                >
                  Ver inscripciones
                </button>

                <button
                  className={styles.buttonSecondary}
                  onClick={() => navigate("/activity/reports")}
                >
                  Generar reportes
                </button>
              </>
            )}

            <button
              className={styles.buttonSecondary}
              onClick={() => navigate("/activity/list")}
            >
              Listar actividad
            </button>

            <button
              className={styles.buttonSecondary}
              onClick={() => navigate("/activity/inscription/create")}
            >
              Inscribirse a una actividad
            </button>

            <button
              className={styles.buttonSecondary}
              onClick={() => navigate("/activity/inscription/me")}
            >
              Mis actividades
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
