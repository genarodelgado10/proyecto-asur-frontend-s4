import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  listarPerfiles,
  eliminarPerfil,
  reactivarPerfil,
  type Perfil,
} from "../../api/profileService";
import styles from "./ProfilesList.module.css";
import { motion } from "framer-motion";

type FiltroEstado = "" | "ACTIVO" | "INACTIVO";

export default function ProfilesList() {
  const navigate = useNavigate();

  // datos
  const [perfiles, setPerfiles] = useState<Perfil[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // filtros UI
  const [filtroNombre, setFiltroNombre] = useState<string>("");
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>("");

  // confirmación
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [perfilSeleccionado, setPerfilSeleccionado] = useState<Perfil | null>(null);
  const [accion, setAccion] = useState<"ELIMINAR" | "REACTIVAR" | null>(null);

  const logo = "/android-chrome-512x512.png";

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const data = await listarPerfiles(); 
        setPerfiles(data);
      } catch (e: any) {
        alert(e?.message ?? "Error al cargar los perfiles");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  
  const perfilesFiltrados = useMemo(() => {
    const q = filtroNombre.trim().toLowerCase();
    return perfiles.filter((p) => {
      const okNombre = !q || p.nombre.toLowerCase().includes(q);
      const okEstado = !filtroEstado || p.estado === filtroEstado;
      return okNombre && okEstado;
    });
  }, [perfiles, filtroNombre, filtroEstado]);

  const recargar = async () => {
    try {
      setLoading(true);
      const data = await listarPerfiles();
      setPerfiles(data);
    } catch (e: any) {
      alert(e?.message ?? "Error al recargar");
    } finally {
      setLoading(false);
    }
  };

  const handleAccion = (perfil: Perfil, tipo: "ELIMINAR" | "REACTIVAR") => {
    setPerfilSeleccionado(perfil);
    setAccion(tipo);
    setConfirmVisible(true);
  };

  const handleConfirm = async () => {
    if (!perfilSeleccionado || !accion) return;
    try {
      if (accion === "ELIMINAR") {
        await eliminarPerfil(perfilSeleccionado.id);
        alert(`🗑️ Perfil "${perfilSeleccionado.nombre}" eliminado correctamente.`);
      }
      if (accion === "REACTIVAR") {
        await reactivarPerfil(perfilSeleccionado.id);
        alert(`🔄 Perfil "${perfilSeleccionado.nombre}" reactivado correctamente.`);
      }
      await recargar();
    } catch (e: any) {
      alert(e?.message ?? "Error en la operación");
    } finally {
      setConfirmVisible(false);
      setPerfilSeleccionado(null);
      setAccion(null);
    }
  };


  return (
    <div className={styles.page}>
      <motion.div className={styles.card}
      initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
        <img src={logo} alt="Logo ASUR" className={styles.logo} />
        <h1 className={styles.title}>Listado de Perfiles</h1>

        {/* Filtros */}
        <div className={styles.filters}>
          <div className={styles.filterItem}>
            <label htmlFor="fNombre">Nombre</label>
            <input
              id="fNombre"
              type="text"
              placeholder="Buscar por nombre…"
              value={filtroNombre}
              onChange={(e) => setFiltroNombre(e.target.value)}
            />
          </div>

          <div className={styles.filterItem}>
            <label htmlFor="fEstado">Estado</label>
            <select
              id="fEstado"
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value as FiltroEstado)}
            >
              <option value="">Todos</option>
              <option value="ACTIVO">Activos</option>
              <option value="INACTIVO">Inactivos</option>
            </select>
          </div>

          <button
            type="button"
            className={styles.btnClear}
            onClick={() => {
              setFiltroNombre("");
              setFiltroEstado("");
            }}
            disabled={loading || (!filtroNombre && !filtroEstado)}
          >
            Limpiar filtros
          </button>
        </div>

        {loading ? (
          <p className={styles.muted}>Cargando…</p>
        ) : (
          <>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Descripción</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {perfilesFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan={4} className={styles.muted}>
                      Sin resultados
                    </td>
                  </tr>
                ) : (
                  perfilesFiltrados.map((perfil) => (
                    <tr key={perfil.id}>
                      <td>{perfil.nombre}</td>
                      <td>{perfil.descripcion}</td>
                      <td
                        className={
                          perfil.estado === "ACTIVO" ? styles.activo : styles.inactivo
                        }
                      >
                        {perfil.estado}
                      </td>
                      <td className={styles.actions}>
                        <button onClick={() => navigate(`/profiles/${perfil.id}/edit`)}>
                          Editar
                        </button>

                        {perfil.estado === "ACTIVO" ? (
                          <button
                            className={styles.btnDelete}
                            onClick={() => handleAccion(perfil, "ELIMINAR")}
                          >
                            Eliminar
                          </button>
                        ) : (
                          <button
                            className={styles.btnReactivar}
                            onClick={() => handleAccion(perfil, "REACTIVAR")}
                          >
                            Reactivar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            <button className={styles.btnVolver} onClick={() => navigate("/profiles")}>
              Volver al Menú
            </button>
          </>
        )}

        {confirmVisible && (
          <div className={styles.confirmBox}>
            <p className={styles.confirmText}>
              {accion === "ELIMINAR"
                ? `¿Desea eliminar el perfil "${perfilSeleccionado?.nombre}"?`
                : `¿Desea reactivar el perfil "${perfilSeleccionado?.nombre}"?`}
            </p>
            <div className={styles.confirmActions}>
              <button onClick={handleConfirm} className={styles.confirmBtn}>
                Confirmar
              </button>
              <button
                onClick={() => setConfirmVisible(false)}
                className={styles.cancelBtn}
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
