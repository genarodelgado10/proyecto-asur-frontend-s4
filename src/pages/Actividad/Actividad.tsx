import styles from './Actividad.module.css'

const Actividad = () => {
    return (
    <div className={styles.container}>
      <h1 className={styles.title}>Menú de actividades</h1>

      <div className={styles.buttonGroup}>
        <button className={styles.button}>Inscribirse a una actividad</button>
        <button className={styles.button}>Mis actividades</button>
      </div>
    </div>
  )
}
export default Actividad
