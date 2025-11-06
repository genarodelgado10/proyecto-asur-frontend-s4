import { useState } from "react";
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
    requiereInsc: "",
    fechaInsc: "",
    costo: "",
    tipoPago: "",
    observaciones: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:8080/actividades/crear", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert("Actividad creada con éxito");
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
        <label>Tipo de actividad:</label>
        <textarea
          name="descripcion"
          value={formData.nombre}
          onChange={handleChange}
        />

        <label>Fecha:</label>
        <input
          type="date"
          name="fecha"
          value={formData.fecha}
          onChange={handleChange}
        />

        <label>Lugar:</label>
        <input
          type="text"
          name="lugar"
          value={formData.lugar}
          onChange={handleChange}
        />

        <label>Cupo máximo:</label>
        <input
          type="number"
          name="cupo"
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
