import styles from "./MenuPrincipal.module.css";
import Navbar from "@/components/Navbar";

export default function MenuPrincipal() {
    return (
        <>
            <Navbar />

            <div className={styles.page}>
                <main className={styles.hero}>

                    <div className={styles.sideLeft}>
                        <h3 className={styles.sideTitle}>Nuestra misión</h3>
                        <p className={styles.sideText}>
                            Promover la inclusión, fortalecer la identidad sorda y defender la Lengua de Señas Uruguaya.
                        </p>

                        <h3 className={styles.sideTitle}>Visión</h3>
                        <p className={styles.sideText}>
                            Ser referente nacional en cultura, educación y derechos de la comunidad sorda.
                        </p>

                        <h3 className={styles.sideTitle}>Valores</h3>
                        <p className={styles.sideText}>
                            Identidad, comunidad, accesibilidad, cooperación y respeto.
                        </p>
                    </div>

                    <div className={styles.heroContainer}>
                        <div className={styles.blendBg}></div>

                        <div className={styles.heroContent}>
                            <img src="/asur.png" alt="Logo ASUR" className={styles.logoHero}/>

                            <h1 className={styles.title}>ASUR</h1>
                            <h2 className={styles.subtitle}>Asociación de Sordos del Uruguay</h2>

                            <p className={styles.description}>
                                Fundada el <strong>5 de mayo de 1928</strong>, ASUR es la institución social más antigua
                                de la comunidad sorda uruguaya. Promueve la inclusión, la cultura y la Lengua de Señas
                                Uruguaya (LSU), fortaleciendo los derechos y la identidad de las personas sordas.
                            </p>

                            <div className={styles.socialButtons}>
                                <a href="https://www.facebook.com/asur1928" target="_blank"
                                   className={styles.socialBtnFb}>
                                    Facebook
                                </a>

                                <a href="https://www.instagram.com/asur1928/" target="_blank"
                                   className={styles.socialBtnIg}>
                                    Instagram
                                </a>
                            </div>

                        </div>
                    </div>

                    <div className={styles.sideRight}>
                        <h3 className={styles.sideTitle}>Actividades</h3>
                        <p className={styles.sideText}>
                            Talleres, encuentros culturales, cursos de LSU y eventos deportivos.
                        </p>

                        <h3 className={styles.sideTitle}>Comunidad</h3>
                        <p className={styles.sideText}>
                            Una red activa de personas sordas, familias e intérpretes.
                        </p>

                        <h3 className={styles.sideTitle}>Cultura Sorda</h3>
                        <p className={styles.sideText}>
                            Tradiciones, identidad y patrimonio visual-lingüístico único.
                        </p>
                    </div>

                </main>
            </div>
        </>
    );
}
