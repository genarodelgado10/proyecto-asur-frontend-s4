import { useState, useMemo, type FormEvent } from "react";
import styles from "./ReserveSpace.module.css";
import { useNavigate } from "react-router-dom";
import type { Espacio } from "@/pages/Spaces/espaciosShared";
import { motion } from "framer-motion";
import {
    isApiEspacioArray,
    mapApiToEspacio,
    ESPACIOS_API,
} from "@/pages/Spaces/espaciosShared";
import Navbar from "@/components/Navbar";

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

    // espacios para el selector
    const [espacios, setEspacios] = useState<Espacio[]>([]);
    const [cargandoEspacios, setCargandoEspacios] = useState<boolean>(false);
    const [errorEspacios, setErrorEspacios] = useState<string>("");
    const [selectorAbierto, setSelectorAbierto] = useState<boolean>(false);
    const [reservaOk, setReservaOk] = useState<boolean>(false);


    // Solo dígitos (0-9)
    const onlyDigits = (v: string) => v.replace(/\D/g, "");



    // DTO
    const reserva = {
        id_espacio: Number(idEspacio),
        fecha_reserva: fechaReserva,
        hora_reserva: horaReserva,
        duracion: Number(duracion),
        cantidad_personas: Number(cantidadPersonas),
        imp_pagado: Number(importeSenia),
    };

    const handleReturn = () => navigate("/spaces/menu");

    // carga de espacios activos
    const fetchEspaciosActivos = async () => {
        try {
            setCargandoEspacios(true);
            setErrorEspacios("");

            const res = await fetch(`${ESPACIOS_API}/listar/activos-reserva`, {
                credentials: "include",
            });

            if (!res.ok) throw new Error(await res.text());

            const raw: unknown = await res.json();
            if (!isApiEspacioArray(raw)) throw new Error("Formato de respuesta inválido.");

            const mapped = raw.map(mapApiToEspacio).filter(e => e.estado);
            setEspacios(mapped);
        } catch (err) {
            console.error("Error cargando espacios:", err);
            setErrorEspacios(
                err instanceof Error ? err.message : "No se pudo cargar el listado de espacios."
            );
        } finally {
            setCargandoEspacios(false);
        }
    };

    // Abrir selector (si no hay datos aún, los carga)
    const abrirSelector = () => {
        setSelectorAbierto(true);
        if (espacios.length === 0 && !cargandoEspacios) {
            void fetchEspaciosActivos();
        }
    };

    const cerrarSelector = () => {
        setSelectorAbierto(false);
    };

    // Espacio elegido
    const espacioSeleccionado = useMemo(
        () => espacios.find(e => String(e.id) === idEspacio) || null,
        [espacios, idEspacio]
    );

    const handleSeleccionEspacio = (esp: Espacio) => {
        setIdEspacio(String(esp.id));
        setSelectorAbierto(false);
    };

    const validate = (): string => {
        if (!/^\d+$/.test(idEspacio) || reserva.id_espacio <= 0) {
            return "Debés seleccionar un espacio válido.";
        }

        if (!fechaReserva) return "La fecha de la actividad es obligatoria.";
        if (!horaReserva) return "La hora de la actividad es obligatoria.";

        if (!/^\d+$/.test(duracion) || reserva.duracion <= 0) {
            return "La duración debe ser un entero mayor a 0 (en horas).";
        }

        if (!/^\d+$/.test(cantidadPersonas) || reserva.cantidad_personas <= 0) {
            return "La cantidad de personas debe ser un entero mayor a 0.";
        }

        const cant = Number(cantidadPersonas);
        if (cant <= 0) {
            return "La cantidad de personas debe ser un entero mayor a 0.";
        }

        if (espacioSeleccionado && cant > espacioSeleccionado.capacidad) {
            return `La cantidad de personas no puede superar la capacidad del espacio (${espacioSeleccionado.capacidad}).`;
        }

        if (!/^\d+$/.test(importeSenia) || reserva.imp_pagado <= 0) {
            return "El importe de la seña debe ser un entero mayor a 0.";
        }

        return "";
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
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
            //Reserva Realizada con exito
            setReservaOk(true);

        } catch (err: unknown) {
            let msg = "Error inesperado";
            if (err instanceof Error) msg = err.message;
            setError(msg);
            console.error("Fallo al reservar espacio:", err);
        }
    };

    return (
        <>
        <Navbar/>
        <motion.div className={styles.createSpace}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
            <img
                src="/android-chrome-512x512.png"
                className={styles.logo}
            />
            <h1 className={styles.h1}>Reservar un espacio</h1>

            <form onSubmit={handleSubmit}>
                {/* Selector de espacio */}
                <div className={styles.spaceChooser}>
                    <div className={styles.spaceInfo}>
                        {espacioSeleccionado ? (
                            <>
                                <div className={styles.spaceName}>
                                    {espacioSeleccionado.nombre}
                                </div>
                                <div className={styles.spaceCapacity}>
                                    Capacidad: {espacioSeleccionado.capacidad} personas
                                </div>
                            </>
                        ) : (
                            <div className={styles.spacePlaceholder}>
                                Ningún espacio seleccionado
                            </div>
                        )}
                    </div>
                    <button
                        type="button"
                        className={styles.buttonSecondary}
                        onClick={abrirSelector}
                    >
                        Elegir espacio
                    </button>
                </div>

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
                    <button
                        type="button"
                        onClick={handleReturn}
                        className={styles.buttonSecondary}
                    >
                        Volver
                    </button>
                </div>
            </form>

            {/* Overlay del selector de espacios */}
            {selectorAbierto && (
                <div className={styles.overlay} role="dialog" aria-modal="true">
                    <div className={styles.modal}>
                        <h3 className={styles.modalTitle}>Elegir espacio</h3>

                        {cargandoEspacios && (
                            <p className={styles.modalText}>Cargando espacios…</p>
                        )}

                        {errorEspacios && (
                            <p className={styles.modalText}>{errorEspacios}</p>
                        )}

                        {!cargandoEspacios && !errorEspacios && espacios.length === 0 && (
                            <p className={styles.modalText}>
                                No hay espacios activos disponibles.
                            </p>
                        )}



                        {!cargandoEspacios && espacios.length > 0 && (
                            <table className={styles.table}>
                                <thead>
                                <tr>
                                    <th>Nombre</th>
                                    <th>Capacidad</th>
                                    <th>Precio socio</th>
                                    <th>Precio no socio</th>
                                    <th>Vigencia</th>
                                    <th></th>
                                </tr>
                                </thead>
                                <tbody>
                                {espacios.map((e) => (
                                    <tr key={e.id}>
                                        <td>{e.nombre}</td>
                                        <td>{e.capacidad}</td>
                                        <td>{e.precio_socio ?? "-"}</td>
                                        <td>{e.precio_no_socio ?? "-"}</td>
                                        <td>{e.vigprecio ? e.vigprecio.substring(0, 10) : "-"}</td>
                                        <td>
                                            <button
                                                type="button"
                                                className={styles.btnPrimary}
                                                onClick={() => handleSeleccionEspacio(e)}
                                            >
                                                Seleccionar
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        )}

                        <div className={styles.modalActions}>
                            <button
                                type="button"
                                className={styles.btnGhost}
                                onClick={cerrarSelector}
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Cartel de reserva exitosa */}
            {reservaOk && (
                <div className={styles.overlay} role="dialog" aria-modal="true">
                    <div className={styles.modal}>
                        <h3
                            className={`${styles.modalTitle} ${styles.successTitle}`}
                        >
                            Reserva registrada
                        </h3>
                        <p className={styles.modalText}>
                            La reserva se realizó con éxito.
                        </p>

                        <div className={styles.modalActions}>
                            <button
                                type="button"
                                className={styles.buttonSecondary}
                                onClick={() => setReservaOk(false)}
                            >
                                Seguir reservando
                            </button>
                            <button
                                type="button"
                                className={styles.buttonPrimary}
                                onClick={() => navigate("/spaces/reservations")}
                            >
                                Ver reservas
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </motion.div>
        </>
    );
}