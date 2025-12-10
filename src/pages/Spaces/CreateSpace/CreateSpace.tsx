import { useState} from "react";
import styles from "./CreateSpace.module.css";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { motion } from "framer-motion";
const API_BASE = import.meta.env.VITE_API_BASE;


export default function CreateSpace() {
    const navigate = useNavigate();
    const [error, setError] = useState<string>("");
    const [nombre, setNombre] = useState<string>("");
    const [capacidad, setCapacidad] = useState<string>("");
    const [precioSocio, setPrecioSocio] = useState<string>("");
    const [precioNoSocio, setPrecioNoSocio] = useState<string>("");
    const [fechaVigencia, setFechaVigencia] = useState<string>("");
    const [observacion, setObservacion] = useState<string>("");

    // Solo dígitos (0-9)
    const onlyDigits = (v: string) => v.replace(/\D/g, "");

    const espacio = {
        nombre: nombre.trim(),
        capacidad: Number(capacidad),
        precio_socio: Number(precioSocio),
        precio_no_socio: Number(precioNoSocio),
        vigprecio: fechaVigencia, // yyyy-MM-dd
        observacion: observacion.trim() || null,
    };

    const handleReturn = () => navigate("/spaces/menu");

    const validate = () => {
        if (!espacio.nombre) return "El nombre es obligatorio.";
        if (!/^\d+$/.test(capacidad) || espacio.capacidad <= 0)
            return "La capacidad debe ser un entero mayor a 0.";
        if (!/^\d+$/.test(precioSocio))
            return "Precio socio debe ser un entero.";
        if (!/^\d+$/.test(precioNoSocio))
            return "Precio no socio debe ser un entero.";
        if (!fechaVigencia) return "La fecha de vigencia es obligatoria.";

        if (espacio.precio_no_socio <= 0)
            return "El precio para no socio debe ser mayor que cero.";
        if (espacio.precio_socio < 0)
            return "El precio para socio no puede ser negativo.";
        if (espacio.precio_no_socio <= espacio.precio_socio)
            return "El precio no socio debe ser mayor que el precio socio.";

        return "";
    };
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        const msg = validate();
        if (msg) { setError(msg); return; }

        try {
            const resp = await fetch(`${API_BASE}/espacios/crear`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",              // manda cookie
                body: JSON.stringify(espacio),
            });

            const ct = resp.headers.get("content-type") ?? "";
            const raw = await resp.text();
            const data = ct.includes("application/json") && raw ? JSON.parse(raw) : null;

            if (resp.status === 401) {
                setError("Sesión expirada. Iniciá sesión nuevamente.");
                navigate("/login");
                return;
            }

            if (!resp.ok) {
                setError(data?.message || (raw || `Error ${resp.status}`));
                return;
            }

            setError("");
            navigate("/spaces/finish");
        } catch (err: unknown) {
            let msg = "Error inesperado";
            if (err instanceof Error) msg = err.message;
            setError(msg);
            console.error("Fallo al crear espacio:", err);
        }
    };

    return (
        <>
        <Navbar/>
        <motion.div className={styles.createSpace}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
            <img src="/android-chrome-512x512.png" className={styles.logo} />
            <h1 className={styles.h1}>Ingresar un espacio</h1>

            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Nombre"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    required
                />

                <input

                    type="number"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    min={1}
                    step={1}
                    placeholder="Capacidad"
                    value={capacidad}
                    onChange={(e) => setCapacidad(onlyDigits(e.target.value))}
                    onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
                    required
                />

                <div className={styles.precios}>
                    <input

                        type="number"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        min={0}
                        step={1}
                        placeholder="Precio Socio"
                        value={precioSocio}
                        onChange={(e) => setPrecioSocio(onlyDigits(e.target.value))}
                        onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
                        required
                    />
                    <input

                        type="number"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        min={0}
                        step={1}
                        placeholder="Precio No Socio"
                        value={precioNoSocio}
                        onChange={(e) => setPrecioNoSocio(onlyDigits(e.target.value))}
                        onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
                        required
                    />
                </div>

                <input
                    type="date"
                    value={fechaVigencia}
                    onChange={(e) => setFechaVigencia(e.target.value)}
                    required
                />

                <textarea
                    className={styles.observacion}
                    placeholder="Observación del Espacio (Opcional)"
                    value={observacion}
                    onChange={(e) => setObservacion(e.target.value)}
                />

                {error && <p className={styles.msgError}>{error}</p>}

                <div className={styles.buttonRow}>
                    <button type="submit" className={styles.buttonPrimary}>Crear espacio</button>
                    <button type="button" onClick={handleReturn} className={styles.buttonSecondary}>Volver</button>
                </div>
            </form>
        </motion.div>
        </>
        
    );
}
