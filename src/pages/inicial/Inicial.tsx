import styles from './Inicial.module.css'

export default function Inicial(){
    return (
        <>
            <h1 className={`${styles.h1} ${styles.bienvenido}`}>Bienvenido a nuestra web oficial!</h1>
            <div>
            <img src="/android-chrome-512x512.png" id={styles.logo}/>
            <h1 className={styles.h1}>ASUR</h1>
            <h2 className={styles.h2}>Asociación de Sordos del Uruguay</h2>
            <div className={`${styles.div} ${styles.redes}` }>
                <a className={styles.a} href="https://www.facebook.com/asur1928" target="_blank"><img src="/Facebook_Logo_(2019).png" className={styles.facebook}/></a>
                <a className={styles.a} href="https://www.instagram.com/asur1928/" target='_blank' ><img src="Instagram_icon.png" className={styles.instagram}/></a>
            </div>
        </div>
        
            
        </>
    );
}