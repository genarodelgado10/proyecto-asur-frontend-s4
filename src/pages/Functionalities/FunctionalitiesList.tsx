import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  listarFuncionalidades,
  bajaLogicaFuncionalidad,
  reactivarFuncionalidad,
  type Funcionalidad,
} from "../../api/functionalitiesService";
import styles from "./FunctionalitiesList.module.css";

type FiltroEstado = "" | "ACTIVO" | "INACTIVO";

export default function FunctionalitiesList() {
  const navigate = useNavigate();


  const [funcionalidades, setFuncionalidades] = useState<Funcionalidad[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

 
  const [filtroNombre, setFiltroNombre] = useState<string>("");
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>("");

  
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [seleccionada, setSeleccionada] = useState<Funcionalidad | null>(null);
  const [accion, setAccion] = useState<"ELIMINAR" | "REACTIVAR" | null>(null);

  const logo = "/android-chrome-512x512.png";

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await listarFuncionalidades();
        setFuncionalidades((res as any).content ?? (res as any) ?? []);
      } catch (e: any) {
        alert(e?.message ?? "Error al cargar las funcionalidades");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtradas = useMemo(() => {
    const q = filtroNombre.trim().toLowerCase();
    return funcionalidades.filter((f) => {
      const okNombre = !q || f.nombre.toLowerCase().includes(q);
      const okEstado = !filtroEstado || f.estado === filtroEstado;
      return okNombre && okEstado;
    });
  }, [funcionalidades, filtroNombre, filtroEstado]);

  const recargar = async () => {
    try {
      setLoading(true);
      const res = await listarFuncionalidades();
      setFuncionalidades((res as any).content ?? (res as any) ?? []);
    } catch (e: any) {
      alert(e?.message ?? "Error al recargar");
    } finally {
      setLoading(false);
    }
  };

  const handleAccion = (f: Funcionalidad, tipo: "ELIMINAR" | "REACTIVAR") => {
    setSeleccionada(f);
    setAccion(tipo);
    setConfirmVisible(true);
  };

  const handleConfirm = async () => {
    if (!seleccionada || !accion) return;
    try {
      if (accion === "ELIMINAR") {
        await bajaLogicaFuncionalidad(seleccionada.id);
        alert("Funcionalidad inactivada correctamente.");
      }
      if (accion === "REACTIVAR") {
        await reactivarFuncionalidad(seleccionada.id);
        alert("Funcionalidad reactivada correctamente.");
      }
      await recargar();
    } catch (e: any) {
      alert(e?.message ?? "Error en la operación");
    } finally {
      setConfirmVisible(false);
      setSeleccionada(null);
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
        <h1 className={styles.title}>Listado de Funcionalidades</h1>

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
                {filtradas.length === 0 ? (
                  <tr>
                    <td colSpan={4} className={styles.muted}>
                      Sin resultados
                    </td>
                  </tr>
                ) : (
                  filtradas.map((f) => (
                    <tr key={f.id}>
                      <td>{f.nombre}</td>
                      <td>{f.descripcion}</td>
                      <td className={f.estado === "ACTIVO" ? styles.activo : styles.inactivo}>
                        {f.estado}
                      </td>
                      <td className={styles.actions}>
                        <button onClick={() => navigate(`/functionalities/${f.id}/edit`)}>
                          Editar
                        </button>

                        {f.estado === "ACTIVO" ? (
                          <button
                            className={styles.btnDelete}
                            onClick={() => handleAccion(f, "ELIMINAR")}
                          >
                            Eliminar
                          </button>
                        ) : (
                          <button
                            className={styles.btnReactivar}
                            onClick={() => handleAccion(f, "REACTIVAR")}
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

            <button
              className={styles.btnVolver}
              onClick={() => navigate("/functionalities")}
            >
              Volver al Menú
            </button>
          </>
        )}

        {confirmVisible && (
          <div className={styles.confirmBox}>
            <p className={styles.confirmText}>
              {accion === "ELIMINAR"
                ? `¿Desea inactivar la funcionalidad "${seleccionada?.nombre}"?`
                : `¿Desea reactivar la funcionalidad "${seleccionada?.nombre}"?`}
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
