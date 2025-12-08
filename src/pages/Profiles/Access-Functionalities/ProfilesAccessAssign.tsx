import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./ProfilesAccessAssign.module.css";
import { motion } from "framer-motion";

import {
  getPerfilesSlim,
  getAccesosByPerfil,
  setAccesoPerfil,
  removeAcceso,
  type PerfilSlim,
} from "../../../api/profileAccessService";

import { listarFuncionalidades } from "../../../api/functionalitiesService";

type FuncSlim = { id: number; nombre: string; descripcion?: string };

export default function ProfilesAccessAssign() {
  const navigate = useNavigate();

  
  const [perfiles, setPerfiles] = useState<PerfilSlim[]>([]);
  const [funcs, setFuncs] = useState<FuncSlim[]>([]);
  const [perfilSel, setPerfilSel] = useState<number | "">("");
  const [seleccion, setSeleccion] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [q, setQ] = useState("");

 
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [preview, setPreview] = useState<{ agregar: { id: number; nombre: string }[]; quitar: number[] }>({
    agregar: [],
    quitar: [],
  });

  const logo = "/android-chrome-512x512.png";
  const perfilActual = useMemo(
    () => perfiles.find((p) => p.id === perfilSel) ?? null,
    [perfiles, perfilSel]
  );

  
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [p, f] = await Promise.all([
          getPerfilesSlim(),
          listarFuncionalidades({ estado: "ACTIVO", size: 1000 }),
        ]);
        setPerfiles(p);
        setFuncs(
          f.map((x: any) => ({
            id: x.id,
            nombre: x.nombre,
            descripcion: x.descripcion,
          }))
        );
      } finally {
        setLoading(false);
      }
    })();
  }, []);

 
  const loadAccesosPerfil = async (id: number) => {
    setLoading(true);
    try {
      const actuales = await getAccesosByPerfil(id, perfiles.find((p) => p.id === id)?.nombre);
      setSeleccion(actuales.map((a) => Number(a.idFuncionalidad)));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!perfilSel) return;
    void loadAccesosPerfil(Number(perfilSel));
  }, [perfilSel, perfiles.length]);

 
  const toggle = (id: number) => {
    setSeleccion((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const nombrePorId = (id: number) => funcs.find((f) => f.id === id)?.nombre ?? String(id);

  
  const preConfirm = async () => {
    if (!perfilSel) {
      alert("Seleccioná un perfil.");
      return;
    }
    setSaving(true);
    try {
      const actuales = await getAccesosByPerfil(Number(perfilSel), perfilActual?.nombre);
      const actualesIds = new Set(currentesToIds(actuales));

      const selSet = new Set(seleccion);

      
      const paraAgregarIds = [...selSet].filter((id) => !actualesIds.has(id));
      const paraQuitarIds = [...actualesIds].filter((id) => !selSet.has(id));

      if (paraAgregarIds.length === 0 && paraQuitarIds.length === 0) {
        alert("No hay cambios para guardar.");
        return;
      }

      const agregarConNombre = paraAgregarIds.map((id) => ({ id, nombre: nombrePorId(id) }));
      setPreview({ agregar: agregarConNombre, quitar: paraQuitarIds });
      setConfirmVisible(true);
    } catch (e: any) {
      alert(e?.message ?? "No se pudo preparar la confirmación.");
    } finally {
      setSaving(false);
    }
  };


  const handleConfirm = async () => {
    if (!perfilSel) return;
    try {
      setSaving(true);

      for (const item of preview.agregar) {
        await setAccesoPerfil(Number(perfilSel), item.id);
      }
      for (const id of preview.quitar) {
        await removeAcceso(Number(perfilSel), id);
      }

      await loadAccesosPerfil(Number(perfilSel));
      setConfirmVisible(false);

      alert("Accesos actualizados con éxito.");
      navigate("/profiles/access/list"); 
    } catch (e: any) {
      alert(e?.message ?? "Error al actualizar accesos.");
    } finally {
      setSaving(false);
    }
  };

  const filtradas = q.trim()
    ? funcs.filter((f) => (f.nombre + " " + (f.descripcion ?? "")).toLowerCase().includes(q.toLowerCase()))
    : funcs;

  return (
    <div className={styles.page}>
      <motion.div className={styles.card}
      initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
        <img src={logo} alt="Logo ASUR" className={styles.logo} />
        <h1 className={styles.title}>Asignar Funcionalidades a un Perfil</h1>

        <div className={styles.controls}>
          <div className={styles.controlItem}>
            <label htmlFor="perfil">Perfil</label>
            <select
              id="perfil"
              value={perfilSel}
              onChange={(e) => setPerfilSel(e.target.value === "" ? "" : Number(e.target.value))}
              disabled={loading || saving}
            >
              <option value="">— Seleccione —</option>
              {perfiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.controlItem}>
            <label htmlFor="buscar">Buscar funcionalidades</label>
            <input
              id="buscar"
              placeholder="Filtrar funcionalidades…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              disabled={loading}
            />
          </div>

          <button type="button" className={styles.btnClear} onClick={() => setQ("")} disabled={loading || !q}>
            Limpiar
          </button>
        </div>

        <table className={styles.table}>
          <thead>
            <tr>
              <th style={{ width: "60px" }}></th>
              <th>Funcionalidad</th>
              <th>Descripción</th>
            </tr>
          </thead>
          <tbody>
            {filtradas.length === 0 ? (
              <tr>
                <td colSpan={3} className={styles.muted}>
                  Sin resultados.
                </td>
              </tr>
            ) : (
              filtradas.map((f) => (
                <tr key={f.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={seleccion.includes(f.id)}
                      onChange={() => toggle(f.id)}
                      disabled={!perfilSel || saving || loading}
                    />
                  </td>
                  <td className={styles.funcName}>{f.nombre}</td>
                  <td className={styles.funcDesc}>{f.descripcion ?? ""}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div className={styles.actions}>
          <button onClick={preConfirm} disabled={!perfilSel || saving} className={styles.btnPrimary}>
            {saving ? "Preparando…" : "Guardar"}
          </button>
          <button className={styles.btnVolver} onClick={() => navigate(-1)}>
            Volver
          </button>
        </div>

        {confirmVisible && (
          <div className={styles.confirmBox}>
            <p className={styles.confirmText}>
              Vas a asignar las siguientes funcionalidades al perfil{" "}
              <strong>{perfilActual?.nombre ?? perfilSel}</strong>.
            </p>

            <ul className={styles.confirmList}>
              {preview.agregar.map((it) => (
                <li key={`add-${it.id}`}>{it.nombre}</li>
              ))}
            </ul>

            <div className={styles.confirmActions}>
              <button onClick={handleConfirm} className={styles.confirmBtn} disabled={saving}>
                {saving ? "Guardando…" : "Confirmar"}
              </button>
              <button onClick={() => setConfirmVisible(false)} className={styles.cancelBtn} disabled={saving}>
                Cancelar
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

function currentesToIds(items: { idFuncionalidad: number }[]) {
  return items.map((a) => Number(a.idFuncionalidad));
}
