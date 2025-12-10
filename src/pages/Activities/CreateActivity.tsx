import { useEffect, useState } from "react";
import styles from "./CreateActivity.module.css";
import Navbar from "@/components/Navbar";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import type { TipoActividad } from "@/types/TipoActividadResponse";

const API_BASE = "http://localhost:8080";

const CreateActivity = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    objetivo: "",
    tipoActividad: "",
    fecha: "",
    hora: "",
    espacio: "",
    duracion: "",
    requiereInsc: false,
    fechaInsc: "",
    costo: "",
    observaciones: "",
  });

  const [tiposActividad, setTiposActividad] = useState<TipoActividad[]>([]);
  const [espacios, setEspacios] = useState<{ id: number; nombre: string }[]>([]);
  const [formTipoPago, setFormTipoPago] = useState<string>("SIN_PAGO");
  const [error, setError] = useState<string>("");

  const tiposPago = [
    { label: "Efectivo", value: "EFECTIVO" },
    { label: "Transferencia", value: "TRANSFER" },
    { label: "Débito", value: "DEBITO" },
    { label: "Crédito", value: "CREDITO" },
    { label: "Sin pago", value: "SIN_PAGO" },
  ];

  useEffect(() => {
    fetchTiposActividad();
    fetchEspacios();
  }, []);

  const fetchTiposActividad = async () => {
    try {
      const res = await fetch(`${API_BASE}/tipoactividad/listar`, {
        credentials: "include",
      });
      const ct = res.headers.get("content-type") ?? "";
      const raw = await res.text();
      const data: TipoActividad[] =
        ct.includes("application/json") && raw ? JSON.parse(raw) : [];

      if (res.status === 401) {
        setError("Sesión expirada. Iniciá sesión nuevamente.");
        navigate("/login");
        return;
      }

      if (!res.ok) {
        setError(`Error al obtener tipos de actividad: ${res.status}`);
        return;
      }

      setTiposActividad(data);
    } catch (err: unknown) {
      let msg = "Error inesperado al obtener tipos de actividad";
      if (err instanceof Error) msg = err.message;
      setError(msg);
      console.error(err);
    }
  };

  const fetchEspacios = async () => {
    try {
      const res = await fetch(`${API_BASE}/espacios/listar/activos-reserva`, {
        credentials: "include",
      });
      const ct = res.headers.get("content-type") ?? "";
      const raw = await res.text();
      const data =
        ct.includes("application/json") && raw ? JSON.parse(raw) : [];

      if (res.status === 401) {
        setError("Sesión expirada. Iniciá sesión nuevamente.");
        navigate("/login");
        return;
      }

      if (!res.ok) {
        setError(`Error al obtener espacios: ${res.status}`);
        return;
      }

      setEspacios(data);
    } catch (err: unknown) {
      let msg = "Error inesperado al obtener espacios";
      if (err instanceof Error) msg = err.message;
      setError(msg);
      console.error(err);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    const checkedValue =
      type === "checkbox" ? (e.target as HTMLInputElement).checked : value;

    if (name === "costo") {
      const costoNum = Number(value);
      if (costoNum === 0) {
        setFormTipoPago("SIN_PAGO");
      }
    }

    setFormData({
      ...formData,
      [name]: checkedValue,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const hoy = new Date();
    const fechaAct = new Date(formData.fecha);
    const fechaHoraActividad = new Date(`${formData.fecha}T${formData.hora}`);
    const costoNum = Number(formData.costo);

    if (!formData.nombre.trim()) {
      setError("El nombre de la actividad es obligatorio.");
      return;
    }

    if (formData.nombre.length > 100) {
      setError("El nombre no puede superar los 100 caracteres.");
      return;
    }
    if (formData.nombre.trim().length < 3) {
      setError("El nombre debe tener al menos 3 caracteres.");
      return;
    }

    if (formData.descripcion && formData.descripcion.length > 255) {
      setError("La descripción no puede superar los 255 caracteres.");
      return;
    }

    if (formData.objetivo && formData.objetivo.length > 255) {
      setError("El objetivo no puede superar los 255 caracteres.");
      return;
    }

    if (!formData.tipoActividad) {
      setError("Debes seleccionar un tipo de actividad.");
      return;
    }
    if (!formData.espacio) {
      setError("Debes seleccionar un espacio.");
      return;
    }
    if (!formData.fecha) {
      setError("Debes seleccionar una fecha.");
      return;
    }

    if (fechaAct < new Date(hoy.toDateString())) {
      setError("La fecha de la actividad no puede ser anterior a hoy.");
      return;
    }

    if (!formData.hora) {
      setError("Debes seleccionar una hora.");
      return;
    }

    if (formData.fecha && formData.hora) {
      if (fechaHoraActividad < new Date()) {
        setError("La fecha y hora de la actividad no pueden estar en el pasado.");
        return;
      }
    }

    if (!formData.duracion) {
      setError("Debes ingresar la duración de la actividad.");
      return;
    }

    const dur = Number(formData.duracion);
    if (isNaN(dur) || dur <= 0) {
      setError("La duración debe ser un número mayor a 0.");
      return;
    }

    if (formData.requiereInsc) {
      if (!formData.fechaInsc) {
        setError("Debes seleccionar la fecha de inscripción.");
        return;
      }

      const fechaInsc = new Date(formData.fechaInsc);
      if (fechaInsc > fechaAct) {
        setError("La fecha de inscripción no puede ser posterior a la fecha de la actividad.");
        return;
      }
    }

    if (isNaN(costoNum)) {
      setError("El costo debe ser un número válido.");
      return;
    }

    if (costoNum < 0) {
      setError("El costo no puede ser negativo.");
      return;
    }

    if (costoNum > 0 && (!formTipoPago || formTipoPago === "SIN_PAGO")) {
      setError("Debe seleccionar un tipo de pago válido cuando el costo es mayor a 0.");
      return;
    }

    if (costoNum === 0 && formTipoPago !== "SIN_PAGO") {
      setError("Si el costo es 0, solo puede seleccionar -sin pago-.");
      return;
    }

    if (formData.observaciones && formData.observaciones.length > 255) {
      setError("Las observaciones no pueden superar los 255 caracteres.");
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/actividades/crear`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          nombre: formData.nombre,
          descripcion: formData.descripcion,
          objetivo: formData.objetivo,
          fec_actividad: formData.fecha,
          horaActividad: formData.hora,
          tipoActividad: Number(formData.tipoActividad),
          espacio: Number(formData.espacio),
          duracion: formData.duracion ? Number(formData.duracion) : 0,
          inscripcion: formData.requiereInsc,
          fecha_apertura: formData.requiereInsc ? formData.fechaInsc : null,
          costo: formData.costo ? Number(formData.costo) : 0,
          tipo_pago: formTipoPago,
          observaciones: formData.observaciones || null
        }),
      });

      const raw = await response.text();
      const data = response.headers.get("content-type")?.includes("application/json")
        ? JSON.parse(raw)
        : null;

      if (response.status === 401) {
        setError("Sesión expirada. Iniciá sesión nuevamente.");
        navigate("/login");
        return;
      }

      if (!response.ok) {
        setError(data?.message || (raw || `Error ${response.status}`));
        return;
      }

      alert("Actividad creada con éxito");
      setFormData({
        nombre: "",
        descripcion: "",
        objetivo: "",
        tipoActividad: "",
        fecha: "",
        hora: "",
        espacio: "",
        duracion: "",
        requiereInsc: false,
        fechaInsc: "",
        costo: "",
        observaciones: "",
      });
    } catch (error: unknown) {
      let msg = "Error inesperado al crear la actividad";
      if (error instanceof Error) msg = error.message;
      setError(msg);
      console.error(error);
    }
  };

  return (
    <>
      <Navbar />
      <motion.div className={styles.container}
      initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
        <h1 className={styles.title}>Crear una actividad</h1>

        <form className={styles.form} onSubmit={handleSubmit}>

          <label>Nombre:</label>
          <input
            type="text"
            required
            name="nombre"
            value={formData.nombre}
            onChange={handleChange}
          />

          <label>Descripción:</label>
          <textarea
            name="descripcion"
            value={formData.descripcion}
            onChange={handleChange}
            required
          />

          <label>Objetivo:</label>
          <textarea
            name="objetivo"
            value={formData.objetivo}
            onChange={handleChange}
            required
          />

          <label>Tipo de actividad:</label>
          <select
            name="tipoActividad"
            value={formData.tipoActividad}
            onChange={handleChange}
            className={styles.select}
            required
          >
            <option value="">Selecciona una opción</option>
            {tiposActividad.map((tipo) => (
              <option key={tipo.id} value={tipo.id}>
                {tipo.tipo_act_nombre}
              </option>
            ))}
          </select>

          <label>Fecha:</label>
          <input
            type="date"
            name="fecha"
            value={formData.fecha}
            onChange={handleChange}
            required
          />

          <label>Hora:</label>
          <input
            type="time"
            name="hora"
            value={formData.hora}
            onChange={handleChange}
            required
          />

          <label>Duración (horas):</label>
          <input
            type="number"
            name="duracion"
            placeholder="Ej: 2"
            value={formData.duracion}
            onChange={handleChange}
            required
          />

          <label>Espacio:</label>
          <select
            name="espacio"
            value={formData.espacio}
            onChange={handleChange}
            className={styles.select}
            required
          >
            <option value="">Selecciona un espacio</option>
            {espacios.map((esp) => (
              <option key={esp.id} value={esp.id}>
                {esp.nombre}
              </option>
            ))}
          </select>

          <label className={styles.checkboxRow}>
            Requiere inscripción:
            <input
              type="checkbox"
              name="requiereInsc"
              className={styles.checkbox}
              checked={formData.requiereInsc}
              onChange={handleChange}
            />
          </label>


          {formData.requiereInsc && (
            <>
              <label>Fecha de inscripción:</label>
              <input
                type="date"
                name="fechaInsc"
                value={formData.fechaInsc}
                onChange={handleChange}
              />
            </>
          )}

          <label>Costo:</label>
          <input
            type="number"
            name="costo"
            value={formData.costo}
            onChange={handleChange}
            required
          />

          <label>Tipo de pago:</label>
          <select
            name="tipoPago"
            value={formTipoPago}
            onChange={(e) => setFormTipoPago(e.target.value)}
            className={styles.select}
            required
          >
            <option value="">Selecciona una opción</option>
            {tiposPago.map((pago) => (
              <option key={pago.value} value={pago.value}>
                {pago.label}
              </option>
            ))}
          </select>

          <label>Observaciones:</label>
          <textarea
            name="observaciones"
            value={formData.observaciones}
            onChange={handleChange}
          />
          {error && <p className={styles.msgError}>{error}</p>}

          <button type="submit" className={styles.button}>
            Crear actividad
          </button>
        </form>
      </motion.div>
    </>
  );
};

export default CreateActivity;
