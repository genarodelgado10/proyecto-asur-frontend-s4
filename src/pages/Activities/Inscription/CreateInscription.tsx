import styles from "@/pages/Activities/Inscription/CreateInscription.module.css"
import Navbar from "@/components/Navbar";
import { useState } from "react";
import ActivityList from "./ActivityList";

export default function CreateInscription() {
    const [activeTab, setActiveTab] = useState(1);
    const [canProceedToInscripcion, setCanProceedToInscripcion] = useState(false);
    const [nombre, setNombre] = useState("");
    const [page, setPage] = useState(0);
    const handleTabClick = (tabId: number) =>{
        if ((tabId === 2 || tabId === 3) && !canProceedToInscripcion) {
            alert("¡Debes seleccionar una actividad primero!");
            return;
        }
        setActiveTab(tabId);
    }
    const handleNextPage = (pagina: number) => {
        setPage(pagina+1);
    }
    const renderContent = () =>{
        switch(activeTab){
            case 1:
                return (
                    <>
                    <div className={styles.tab}>
                    <h2>Busca una actividad</h2>
                    <input value={nombre} placeholder="Nombre de la actividad" className={styles.input} type="text" onChange={(e) => setNombre(e.target.value)}></input>
                    <div className={styles.list}>
                    <ActivityList activityName={nombre}/>
                    </div>
                    
                    </div>
                    </>
                );
            case 2:
                return (
                    <>
                    <div className={styles.tab}>
                    <h1>2</h1>
                    </div>
                    </>
                );
            case 3:
                return (
                    <>
                    <div className={styles.tab}>
                    <h1>3</h1>
                    </div>
                    </>
                )
            default: return null;
        }
    }
    return (
        <>
        <Navbar />
        <div className={styles.div}>
            <div className={styles.pasos}>
                <div onClick={(e) => { e.preventDefault(); handleTabClick(1); }} className={`${styles.p1} ${activeTab === 1 ? styles.activeTab : ''}`}>
            <p>Busca una actividad</p>
                </div>
        <div onClick={(e) => { e.preventDefault(); handleTabClick(2); }} className={`${styles.p2} ${activeTab === 2 ? styles.activeTab : ''}`}>
            <p>Inscripcion</p>
        </div>
        <div onClick={(e) => { e.preventDefault(); handleTabClick(3); }} className={`${styles.p3} ${activeTab === 3 ? styles.activeTab : ''}`}>
            <p>Confirmacion</p>
        </div>
            </div>
            {renderContent()}
        </div>
        </>
    );

}