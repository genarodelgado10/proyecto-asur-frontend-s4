import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { crearFuncionalidad } from "../../api/functionalitiesService";
import { motion } from "framer-motion";
import styles from "./FunctionalitiesCreate.module.css";

export default function FunctionalitiesCreate() {
  const navigate = useNavigate();

  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const logo = "/android-chrome-512x512.png";

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) { alert("El nombre es obligatorio."); return; }
    if (!descripcion.trim()) { alert("La descripción es obligatoria."); return; }
    setConfirmVisible(true);
  };

  const handleConfirm = async () => {
    try {
      setSubmitting(true);
      await crearFuncionalidad({
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),        
      });
      alert("Funcionalidad creada con éxito.");
      navigate("/functionalities/list");
    } catch (e: any) {
      alert(e?.message ?? "Error al crear la funcionalidad");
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
        <h1 className={styles.title}>Alta de Funcionalidad</h1>

        <form onSubmit={handleSubmit} className={styles.form}>
          <label htmlFor="nombre">Nombre* (máx. 30)</label>
          <input
            id="nombre"
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ingrese nombre de la funcionalidad"
            maxLength={30}
            required
            disabled={submitting}
          />
          <small className={styles.charCount}>{nombre.length}/30 caracteres</small>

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
          <small className={styles.charCount}>{descripcion.length}/50 caracteres</small>

          <div className={styles.buttons}>
            <button type="submit" disabled={submitting}>
              {submitting ? "Guardando..." : "Guardar"}
            </button>
            <button
              type="button"
              className={styles.btnCancel}
              onClick={() => navigate("/functionalities")}
              disabled={submitting}
            >
              Cancelar
            </button>
          </div>
        </form>

        {confirmVisible && (
          <div className={styles.confirmBox}>
            <p className={styles.confirmText}>
              ¿Desea confirmar el registro de la funcionalidad <strong>{nombre}</strong>?
            </p>
            <div className={styles.confirmActions}>
              <button onClick={handleConfirm} className={styles.confirmBtn} disabled={submitting}>
                {submitting ? "Confirmando..." : "Confirmar"}
              </button>
              <button className={styles.cancelBtn} onClick={() => setConfirmVisible(false)} disabled={submitting}>
                Cancelar
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
