import { useState } from "react";
import styles from "./ReserveSpace.module.css";
import { useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:8080";

export default function ReserveSpace() {
    const navigate = useNavigate();

    const [error, setError] = useState<string>("");

    const [idEspacio, setIdEspacio] = useState<string>("");
    const [fechaReserva, setFechaReserva] = useState<string>("");
    const [horaReserva, setHoraReserva] = useState<string>("");
    const [duracion, setDuracion] = useState<string>("");
    const [cantidadPersonas, setCantidadPersonas] = useState<string>("");
    const [importeSenia, setImporteSenia] = useState<string>("");

    // Solo dígitos (0-9)
    const onlyDigits = (v: string) => v.replace(/\D/g, "");

    // Dto
    const reserva = {
        id_espacio: Number(idEspacio),
        fecha_reserva: fechaReserva,
        hora_reserva: horaReserva,
        duracion: Number(duracion),
        cantidad_personas: Number(cantidadPersonas),
        imp_pagado: Number(importeSenia),
    };

    const handleReturn = () => navigate("/spaces/menu");

    const validate = (): string => {
        if (!/^\d+$/.test(idEspacio) || reserva.id_espacio <= 0) {
            return "El ID de espacio es obligatorio y debe ser un entero mayor a 0.";
        }

        if (!fechaReserva) return "La fecha de la actividad es obligatoria.";
        if (!horaReserva) return "La hora de la actividad es obligatoria.";

        if (!/^\d+$/.test(duracion) || reserva.duracion <= 0) {
            return "La duración debe ser un entero mayor a 0 (en horas).";
        }

        if (!/^\d+$/.test(cantidadPersonas) || reserva.cantidad_personas <= 0) {
            return "La cantidad de personas debe ser un entero mayor a 0.";
        }

        if (!/^\d+$/.test(importeSenia) || reserva.imp_pagado <= 0) {
            return "El importe de la seña debe ser un entero mayor a 0.";
        }

        return "";
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        const msg = validate();
        if (msg) {
            setError(msg);
            return;
        }

        try {
            const resp = await fetch(`${API_BASE}/reservaespacios/crear`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include", // manda cookie con el token
                body: JSON.stringify(reserva),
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
                // Mensajes de las excepciones del back
                setError(data?.message || (raw || `Error ${resp.status}`));
                return;
            }

            setError("");
            // Después de reservar, lo mando al listado de reservas
            navigate("/spaces/reservations");
        } catch (err: unknown) {
            let msg = "Error inesperado";
            if (err instanceof Error) msg = err.message;
            setError(msg);
            console.error("Fallo al reservar espacio:", err);
        }
    };

    return (
        <div className={styles.createSpace}>
            <img src="/android-chrome-512x512.png" className={styles.logo} />
            <h1 className={styles.h1}>Reservar un espacio</h1>

            <form onSubmit={handleSubmit}>
                <input
                    type="number"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    min={1}
                    step={1}
                    placeholder="ID del espacio a reservar"
                    value={idEspacio}
                    onChange={(e) => setIdEspacio(onlyDigits(e.target.value))}
                    onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
                    required
                />

                <input
                    type="date"
                    value={fechaReserva}
                    onChange={(e) => setFechaReserva(e.target.value)}
                    required
                />

                <input
                    type="time"
                    value={horaReserva}
                    onChange={(e) => setHoraReserva(e.target.value)}
                    required
                />

                <input
                    type="number"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    min={1}
                    step={1}
                    placeholder="Duración (horas)"
                    value={duracion}
                    onChange={(e) => setDuracion(onlyDigits(e.target.value))}
                    onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
                    required
                />

                <input
                    type="number"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    min={1}
                    step={1}
                    placeholder="Cantidad de personas"
                    value={cantidadPersonas}
                    onChange={(e) => setCantidadPersonas(onlyDigits(e.target.value))}
                    onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
                    required
                />

                <input
                    type="number"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    min={1}
                    step={1}
                    placeholder="Importe de la seña a pagar"
                    value={importeSenia}
                    onChange={(e) => setImporteSenia(onlyDigits(e.target.value))}
                    onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
                    required
                />

                {error && <p className={styles.msgError}>{error}</p>}

                <div className={styles.buttonRow}>
                    <button type="submit" className={styles.buttonPrimary}>
                        Reservar espacio
                    </button>
                    <button type="button" onClick={handleReturn} className={styles.buttonSecondary}>
                        Volver
                    </button>
                </div>
            </form>
        </div>
    );
}