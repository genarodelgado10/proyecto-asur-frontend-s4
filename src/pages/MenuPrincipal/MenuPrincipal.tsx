import styles from "./MenuPrincipal.module.css";
import Navbar from '@/components/Navbar';

export default function MenuPrincipal() {
  return (
    <>
        <Navbar/>
      <div className={styles.page}>
      <main className={styles.hero}>
        <div className={styles.card}>
          <img
            src="/asur.png"
            alt="Asociación de Sordos del Uruguay"
            className={styles.heroImg}
          />
        </div>
      </main>
    </div>
    </>
    
  );
}
