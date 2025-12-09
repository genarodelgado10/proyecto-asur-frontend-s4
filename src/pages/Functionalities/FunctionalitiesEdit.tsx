import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  obtenerFuncionalidad,
  actualizarFuncionalidad,
} from "../../api/functionalitiesService";
import styles from "./FunctionalitiesEdit.module.css";

type EstadoFunc = "ACTIVO" | "INACTIVO";

function normalizeEstado(value: unknown): EstadoFunc {
  const s = String(value ?? "").toUpperCase().trim();
  return s === "INACTIVO" ? "INACTIVO" : "ACTIVO";
}

export default function FunctionalitiesEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [estado, setEstado] = useState<EstadoFunc>("ACTIVO");
  const [confirmVisible, setConfirmVisible] = useState(false);

  const logo = "/android-chrome-512x512.png";

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const f = await obtenerFuncionalidad(Number(id));
        if (!mounted) return;
        setNombre(f.nombre ?? "");
        setDescripcion(f.descripcion ?? "");
        setEstado(normalizeEstado(f.estado));
        setError(null);
      } catch (e: any) {
        if (!mounted) return;
        setError(e?.message ?? "Error al obtener la funcionalidad");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [id]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!descripcion.trim()) {
      alert("La descripción es obligatoria.");
      return;
    }
    setConfirmVisible(true);
  };

  const handleConfirm = async () => {
    try {
      setSubmitting(true);
      await actualizarFuncionalidad(Number(id), {
        nombre, 
        descripcion: descripcion.trim(),
        estado,
      });
      alert("Funcionalidad actualizada con éxito.");
      navigate("/functionalities/list");
    } catch (e: any) {
      alert(e?.message ?? "Error al actualizar la funcionalidad");
    } finally {
      setSubmitting(false);
      setConfirmVisible(false);
    }
  };

  return (
    <div className={styles.page}>
      <motion.div className={styles.card}
      initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
        <img src={logo} alt="Logo ASUR" className={styles.logo} />
        <h1 className={styles.title}>Modificar Funcionalidad</h1>

        {loading ? (
          <p style={{ color: "#d9dbff" }}>Cargando…</p>
        ) : error ? (
          <p style={{ color: "#ff8c8c" }}>{error}</p>
        ) : (
          <>
            <form onSubmit={handleSubmit} className={styles.form}>
              <label htmlFor="nombre">Nombre* (no editable)</label>
              <input
                id="nombre"
                type="text"
                value={nombre}
                placeholder="Nombre de la funcionalidad"
                disabled
                readOnly
              />

              <label htmlFor="descripcion">Descripción* (máx. 50)</label>
              <textarea
                id="descripcion"
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Describa brevemente la funcionalidad"
                maxLength={50}
                required
                disabled={submitting}
              />
              <small className={styles.charCount}>
                {descripcion.length}/50 caracteres
              </small>

              <label htmlFor="estado">Estado</label>
              <input id="estado" type="text" value={estado} disabled readOnly />

              <div className={styles.buttons}>
                <button type="submit" disabled={submitting}>
                  {submitting ? "Guardando..." : "Guardar"}
                </button>
                <button
                  type="button"
                  className={styles.btnCancel}
                  onClick={() => navigate("/functionalities/list")}
                  disabled={submitting}
                >
                  Cancelar
                </button>
              </div>
            </form>

            {confirmVisible && (
              <div className={styles.confirmBox}>
                <p className={styles.confirmText}>
                  ¿Desea confirmar la modificación de la funcionalidad{" "}
                  <strong>{nombre}</strong>?
                </p>
                <div className={styles.confirmActions}>
                  <button
                    onClick={handleConfirm}
                    className={styles.confirmBtn}
                    disabled={submitting}
                  >
                    {submitting ? "Confirmando..." : "Confirmar"}
                  </button>
                  <button
                    className={styles.cancelBtn}
                    onClick={() => setConfirmVisible(false)}
                    disabled={submitting}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
}
