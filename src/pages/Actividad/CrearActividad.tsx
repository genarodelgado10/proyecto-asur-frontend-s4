import { useEffect, useState } from "react";
import styles from "./CrearActividad.module.css";

const CrearActividad = () => {
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    tipoActividad: "",
    fecha: "",
    hora: "",
    lugar: "",
    duracion: "",
    requiereInsc: false,
    fechaInsc: "",
    costo: "",
    tipoPago: "",
    observaciones: "",
  });

  const [tiposActividad, setTiposActividad] = useState<string[]>([]);
  const tiposPago = [
  { label: "Efectivo", value: "EFECTIVO" },
  { label: "Transferencia", value: "TRANSFER" },
  { label: "Débito", value: "DEBITO" },
];

  useEffect(() => {
  const fetchDatos = async () => {
    try {
      const res = await fetch("http://localhost:8080/api/tipoactividad/listar");
      if (res.ok) {
        const data = await res.json();
        console.log("Datos obtenidos:", data); // 👈 esto te mostrará si llega algo
        setTiposActividad(data);
      } else {
        console.warn("No se pudieron obtener las actividades");
      }
    } catch (error) {
      console.error("Error al obtener datos:", error);
    }
  };

  fetchDatos();
}, []);


  //Manejar cambios en inputs
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;

    const checkedValue =
      type === "checkbox" ? (e.target as HTMLInputElement).checked : value;

    setFormData({
      ...formData,
      [name]: checkedValue,
    });
  };

  //Enviar datos al backend
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:8080/api/actividades/crear", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert("Actividad creada con éxito");
        setFormData({
          nombre: "",
          descripcion: "",
          tipoActividad: "",
          fecha: "",
          hora: "",
          lugar: "",
          duracion: "",
          requiereInsc: false,
          fechaInsc: "",
          costo: "",
          tipoPago: "",
          observaciones: "",
        });
      } else {
        alert("Error al crear la actividad");
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Crear una actividad</h1>

      <form className={styles.form} onSubmit={handleSubmit}>
        <label>Nombre:</label>
        <input
          type="text"
          name="nombre"
          value={formData.nombre}
          onChange={handleChange}
        />

        <label>Descripción:</label>
        <textarea
          name="descripcion"
          value={formData.descripcion}
          onChange={handleChange}
        />

        <label htmlFor="tipoActividad">Tipo de actividad:</label>
        <select
          id="tipoActividad"
          name="tipoActividad"
          value={formData.tipoActividad}
          onChange={handleChange}
          className={styles.select}
        >
          <option value="">Selecciona una opción</option>
          {tiposActividad.map((tipo) => (
            <option key={tipo} value={tipo}>
              {tipo}
            </option>
          ))}
        </select>

        <label>Fecha:</label>
        <input
          type="date"
          name="fecha"
          value={formData.fecha}
          onChange={handleChange}
        />

        <label>Hora:</label>
        <input
          type="time"
          name="hora"
          value={formData.hora}
          onChange={handleChange}
        />

        <label>Lugar:</label>
        <input
          type="text"
          name="lugar"
          value={formData.lugar}
          onChange={handleChange}
        />

        <label>Duración (horas):</label>
        <input
          type="number"
          name="duracion"
          placeholder="Ej: 2"
          value={formData.duracion}
          onChange={handleChange}
        />

        <label> Requiere inscripcion:
          <input
            type="checkbox"
            name="requiereInsc"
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
        />

        <label> Tipo de pago: </label>
        <select name="tipoPago" onChange={handleChange}  className={styles.select}>
          <option value="">Selecciona una opción</option>
          {tiposPago.map((pago) => (
            <option key={pago.value} value={pago.value}>
              {pago.label}
            </option> ))}
        </select>
      

        <label>Observaciones:</label>
        <textarea
          name="observaciones"
          value={formData.observaciones}
          onChange={handleChange}
        />

        <button type="submit" className={styles.button}>
          Crear actividad
        </button>
      </form>
    </div>
  );
};

export default CrearActividad;
