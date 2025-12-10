import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./ProfilesAccessList.module.css";
import { motion } from "framer-motion";

import {
  getPerfilesSlim,
  getAccesosByPerfil,
  removeAcceso,
  type Acceso,
  type PerfilSlim,
} from "../../../api/profileAccessService";

export default function ProfilesAccessList() {
  const navigate = useNavigate();

  const [perfiles, setPerfiles] = useState<PerfilSlim[]>([]);
  const [perfilSel, setPerfilSel] = useState<number | "">("");
  const [data, setData] = useState<Acceso[]>([]);
  const [loading, setLoading] = useState(false);


  const [confirmVisible, setConfirmVisible] = useState(false);
  const [funcToRemove, setFuncToRemove] = useState<number | null>(null);

  const logo = "/android-chrome-512x512.png";

  useEffect(() => {
    (async () => {
      try {
        const p = await getPerfilesSlim();
        setPerfiles(p);
      } catch {
        setPerfiles([]);
      }
    })();
  }, []);

  const load = async (id: number) => {
    setLoading(true);
    try {
      const perfil = perfiles.find((x) => x.id === id);
      const r = await getAccesosByPerfil(id, perfil?.nombre);
      setData(r);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (perfilSel) load(Number(perfilSel));
    
  }, [perfilSel, perfiles.length]);

  const perfilNombre = useMemo(
    () => perfiles.find((p) => p.id === perfilSel)?.nombre ?? "",
    [perfiles, perfilSel]
  );

  const askRemove = (idFuncionalidad: number) => {
    setFuncToRemove(idFuncionalidad);
    setConfirmVisible(true);
  };

  const handleConfirm = async () => {
    if (!perfilSel || funcToRemove == null) return;
    try {
      await removeAcceso(Number(perfilSel), funcToRemove);
      await load(Number(perfilSel));

      window.alert("Acceso eliminado correctamente.");

    } catch (e: any) {
      alert(e?.message ?? "Error al eliminar acceso");
    } finally {
      setConfirmVisible(false);
      setFuncToRemove(null);
    }
  };

  return (
    <div className={styles.page}>
      <motion.div className={styles.card}
      initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
        <img src={logo} alt="Logo ASUR" className={styles.logo} />
        <h1 className={styles.title}>Listado de Accesos por Perfil</h1>

        <div className={styles.filters}>
          <div className={styles.filterItem}>
            <label htmlFor="perfil">Perfil</label>
            <select
              id="perfil"
              value={perfilSel}
              onChange={(e) =>
                setPerfilSel(e.target.value === "" ? "" : Number(e.target.value))
              }
              className={styles.select}
            >
              <option value="">— Seleccione —</option>
              {perfiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className={styles.btnClear}
            onClick={() => {
              setPerfilSel("");
              setData([]);
            }}
            disabled={loading || !perfilSel}
          >
            Limpiar 
          </button>
        </div>

        {loading ? (
          <p className={styles.muted}>Cargando…</p>
        ) : (
          <>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>ID Funcionalidad</th>
                  <th>Funcionalidad</th>
                  <th>Descripción</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {!perfilSel ? (
                  <tr>
                    <td colSpan={4} className={styles.muted}>
                      Seleccione un perfil para ver sus accesos.
                    </td>
                  </tr>
                ) : data.length === 0 ? (
                  <tr>
                    <td colSpan={4} className={styles.muted}>
                      Sin accesos para el perfil <strong>{perfilNombre}</strong>.
                    </td>
                  </tr>
                ) : (
                  data.map((a) => (
                    <tr key={a.idFuncionalidad}>
                      <td>{a.idFuncionalidad}</td>
                      <td>{a.funcionalidad}</td>
                      <td>{a.descripcion ?? ""}</td>
                      <td className={styles.actions}>
                        <button
                          onClick={() => askRemove(a.idFuncionalidad)}
                          className={styles.btnDelete}
                        >
                          Quitar
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            <button className={styles.btnVolver} onClick={() => navigate(-1)}>
              Volver
            </button>
          </>
        )}

        {confirmVisible && (
          <div className={styles.confirmBox}>
            <p className={styles.confirmText}>
              ¿Desea quitar el acceso de la funcionalidad{" "}
              <strong>{funcToRemove}</strong> del perfil{" "}
              <strong>{perfilNombre}</strong>?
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
