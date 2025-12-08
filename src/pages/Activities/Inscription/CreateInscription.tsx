import styles from "@/pages/Activities/Inscription/CreateInscription.module.css"
import Navbar from "@/components/Navbar";
import { useState } from "react";
import ActivityList from "./ActivityList";
import ActivityDetails from "./ActivityDetails";
import Confirm from "./Confirm";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import type { ActividadResponse } from "@/types/ActividadResponse";


export default function CreateInscription() {
    const [activeTab, setActiveTab] = useState(1);
    const [canGoToStep2, setCanGoToStep2] = useState(false);
    const [canGoToStep3, setCanGoToStep3] = useState(false);
    const [actividad, setActividad] = useState<ActividadResponse>();
    const [nombre, setNombre] = useState("");
    const navigate = useNavigate();
    const handleTabClick = (tabId: number) => {
        if (tabId === 2 && !canGoToStep2) {
        alert("Debes seleccionar una actividad primero");
        return;
    }
    if (tabId === 3 && !canGoToStep3) {
        alert("Debes completar la inscripción primero");
        return;
    }
        setActiveTab(tabId);
    }
    const handleFinishInscripcion = () => {
    setCanGoToStep3(true); 
    setActiveTab(3);
    };


    const handleConfirm = () => {
        navigate("/activity");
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
                    <ActivityList onSelect={(actividad) => {setActividad(actividad); setCanGoToStep2(true); setActiveTab(2);}} activityName={nombre}/>
                    </div>
                    
                    </div>
                    </>
                );
            case 2:
                return (
                    <>
                    <div className={styles.tab}>
                    <h2>Inscripcion</h2>
                    </div>
                    <div>
                        <ActivityDetails onFinish={handleFinishInscripcion} activity={actividad} />
                    </div>
                    </>
                );
            case 3:
                return (
                    <>
                    <div className={styles.tab3}>
                    <h2>Confirmacion</h2>
                    <Confirm onFinish={handleConfirm} activity={actividad}/>
                    </div>
                    </>
                )
            default: return null;
        }
    }
    return (
        <>
        <Navbar />
        <motion.div className={styles.div}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
            <div className={styles.pasos}>
                <div onClick={(e) => { e.preventDefault(); handleTabClick(1); }} className={`${styles.p1} ${activeTab === 1 ? styles.activeTab : ''}`}>
            <p>Busca una actividad</p>
                </div>
        <div onClick={(e) => { e.preventDefault(); handleTabClick(2); }} className={`${styles.p2} ${activeTab === 2 ? styles.activeTab : ''}${!canGoToStep2 ? styles.blocked : ''}`}>
            <p>Inscripcion</p>
        </div>
        <div onClick={(e) => { e.preventDefault(); handleTabClick(3); }} className={`${styles.p3} ${activeTab === 3 ? styles.activeTab : ''}${!canGoToStep3 ? styles.blocked : ''}`}>
            <p>Confirmacion</p>
        </div>
            </div>
            {renderContent()}
        </motion.div>
        </>
    );

}