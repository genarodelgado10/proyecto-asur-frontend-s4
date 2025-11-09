import { useEffect, useState } from "react";
import styles from "./datospropios.module.css";

const API = "http://localhost:8080/usuarios";

type UsuarioMe = {
    priNombre: string;
    segNombre?: string;
    priApellido: string;
    segApellido?: string;
    correo: string;
    fechaNacimiento: string; // yyyy-mm-dd
    id_pais: number | string;
    id_departamento: number | string;
    id_ciudad: number | string;
    calle: string;
    nroPuerta: string;
    codPostal: string;
};

function hasText(s?: string) {
    return !!s && s.trim().length > 0;
}

export default function DatosPropiosPage() {
    const [usuario, setUsuario] = useState<UsuarioMe | null>(null);
    const [error, setError] = useState("");
    const [guardando, setGuardando] = useState(false);

    // Éxito general (afuera de modal)
    const [pwSuccess, setPwSuccess] = useState("");

    // Modal / password
    const [pwActual, setPwActual] = useState("");
    const [pwNueva, setPwNueva] = useState("");
    const [pwConfirm, setPwConfirm] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [pwError, setPwError] = useState("");
    const [modalSuccess, setModalSuccess] = useState(""); // éxito dentro del modal
    const [bloquearModal, setBloquearModal] = useState(false); // bloquea acciones mientras muestra éxito

    // Mientras se edita (hay texto en inputs) o se guarda, no permitimos cerrar clickeando fuera
    const isEditandoPassword =
        hasText(pwActual) || hasText(pwNueva) || hasText(pwConfirm) || guardando;

    const fetchUsuario = async () => {
        try {
            const res = await fetch(`${API}/me`, { credentials: "include" });
            if (!res.ok) throw new Error(await res.text());
            const data = await res.json();

            setUsuario({
                priNombre: data.priNombre ?? "",
                segNombre: data.segNombre ?? "",
                priApellido: data.priApellido ?? "",
                segApellido: data.segApellido ?? "",
                correo: data.correo ?? "",
                fechaNacimiento: data.fechaNacimiento
                    ? String(data.fechaNacimiento).slice(0, 10)
                    : "",
                id_pais: data.id_pais ?? "",
                id_departamento: data.id_departamento ?? "",
                id_ciudad: data.id_ciudad ?? "",
                calle: data.calle ?? "",
                nroPuerta: data.nroPuerta ?? "",
                codPostal: data.codPostal ?? "",
            });
            setError("");
        } catch {
            setError("No se pudieron cargar tus datos.");
        }
    };

    useEffect(() => {
        fetchUsuario();
    }, []);

    // Bloquear tecla ESC cuando no se puede cerrar
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (!modalOpen) return;
            if (e.key === "Escape") {
                if (bloquearModal || isEditandoPassword) {
                    e.preventDefault();
                    e.stopPropagation();
                    return;
                }
                setModalOpen(false);
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [modalOpen, bloquearModal, isEditandoPassword]);

    const onChange = (key: keyof UsuarioMe, value: any) => {
        if (!usuario) return;
        setUsuario({ ...usuario, [key]: value });
    };

    const onGuardarDatosPropios = async (e: any) => {
        e.preventDefault();
        if (!usuario) return;

        try {
            setGuardando(true);
            setPwError("");
            setModalSuccess("");
            setPwSuccess("");
            setError("");

            const body: any = {
                priNombre: usuario.priNombre.trim(),
                segNombre: usuario.segNombre?.trim() || "",
                priApellido: usuario.priApellido.trim(),
                segApellido: usuario.segApellido?.trim() || "",
                fechaNacimiento: usuario.fechaNacimiento,
                id_pais: Number(usuario.id_pais),
                id_departamento: Number(usuario.id_departamento),
                id_ciudad: Number(usuario.id_ciudad),
                calle: usuario.calle.trim(),
                nroPuerta: usuario.nroPuerta.trim(),
                codPostal: usuario.codPostal.trim(),
            };

            const quiereCambiarPw =
                hasText(pwActual) || hasText(pwNueva) || hasText(pwConfirm);

            if (quiereCambiarPw) {
                if (!hasText(pwActual) || !hasText(pwNueva) || !hasText(pwConfirm)) {
                    throw new Error(
                        "Para cambiar la contraseña completá todos los campos de contraseña."
                    );
                }
                if (pwNueva.trim() !== pwConfirm.trim()) {
                    throw new Error("La nueva contraseña y su confirmación no coinciden.");
                }
                body.passwordActual = pwActual.trim();
                body.password = pwNueva.trim();
            }

            const res = await fetch(`${API}/me`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(body),
            });

            if (!res.ok) {
                const msg = await res.text();
                throw new Error(msg || "La contraseña no es correcta");
            }

            await fetchUsuario();

            if (quiereCambiarPw) {
                // Éxito de contraseña: bloquear modal, mostrar mensaje y cerrar con delay
                setModalSuccess("Contraseña actualizada correctamente");
                setBloquearModal(true);
                setPwActual("");
                setPwNueva("");
                setPwConfirm("");
                setTimeout(() => {
                    setModalOpen(false);
                    setBloquearModal(false);
                    setModalSuccess("");
                    setPwSuccess("Contraseña actualizada correctamente");
                }, 1200);
            } else {
                setPwSuccess("Cambios guardados correctamente");
            }
        } catch (err: any) {
            const msg =
                typeof err?.message === "string"
                    ? err.message
                    : "Error al guardar los cambios";
            if (modalOpen) setPwError(msg);
            else setError(msg);
        } finally {
            setGuardando(false);
        }
    };

    if (!usuario) return <div className={styles.loading}>Cargando...</div>;

    return (
        <div className={styles.body}>
            <div className={styles.card}>
                <h1 className={styles.title}>Mis Datos</h1>

                {error && <div className={styles.errorBar}>{error}</div>}
                {pwSuccess && <div className={styles.modalSuccess}>{pwSuccess}</div>}

                <form className={styles.form} onSubmit={onGuardarDatosPropios}>
                    <div className={styles.grid2}>
                        <label>
                            Primer Nombre
                            <input
                                value={usuario.priNombre}
                                onChange={(e) => onChange("priNombre", e.target.value)}
                                required
                            />
                        </label>

                        <label>
                            Segundo Nombre
                            <input
                                value={usuario.segNombre || ""}
                                onChange={(e) => onChange("segNombre", e.target.value)}
                            />
                        </label>

                        <label>
                            Primer Apellido
                            <input
                                value={usuario.priApellido}
                                onChange={(e) => onChange("priApellido", e.target.value)}
                                required
                            />
                        </label>

                        <label>
                            Segundo Apellido
                            <input
                                value={usuario.segApellido || ""}
                                onChange={(e) => onChange("segApellido", e.target.value)}
                            />
                        </label>

                        <label>
                            Correo
                            <input value={usuario.correo} disabled />
                        </label>

                        <label>
                            Fecha de Nacimiento
                            <input
                                type="date"
                                value={usuario.fechaNacimiento}
                                onChange={(e) => onChange("fechaNacimiento", e.target.value)}
                                required
                            />
                        </label>

                        <label>
                            País
                            <input
                                value={usuario.id_pais}
                                onChange={(e) => onChange("id_pais", e.target.value)}
                            />
                        </label>

                        <label>
                            Departamento
                            <input
                                value={usuario.id_departamento}
                                onChange={(e) => onChange("id_departamento", e.target.value)}
                            />
                        </label>

                        <label>
                            Ciudad
                            <input
                                value={usuario.id_ciudad}
                                onChange={(e) => onChange("id_ciudad", e.target.value)}
                            />
                        </label>

                        <label>
                            Calle
                            <input
                                value={usuario.calle}
                                onChange={(e) => onChange("calle", e.target.value)}
                            />
                        </label>

                        <label>
                            Nro Puerta
                            <input
                                value={usuario.nroPuerta}
                                onChange={(e) => onChange("nroPuerta", e.target.value)}
                            />
                        </label>

                        <label>
                            Código Postal
                            <input
                                value={usuario.codPostal}
                                onChange={(e) => onChange("codPostal", e.target.value)}
                            />
                        </label>
                    </div>

                    <div className={styles.buttons}>
                        <button type="submit" disabled={guardando}>
                            {guardando ? "Guardando..." : "Guardar cambios"}
                        </button>
                    </div>
                </form>

                <button
                    className={styles.btnCambiarPw}
                    onClick={() => {
                        setPwError("");
                        setModalSuccess("");
                        setModalOpen(true);
                    }}
                >
                    Cambiar Contraseña
                </button>
            </div>

            {modalOpen && (
                <div
                    className={styles.modalOverlay}
                    onClick={() => {
                        // si estoy editando o bloqueado, NO cierro al click afuera
                        if (bloquearModal || isEditandoPassword) return;
                        setModalOpen(false);
                    }}
                >
                    <div
                        className={styles.modal}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2>Cambiar Contraseña</h2>

                        {pwError && <div className={styles.modalError}>{pwError}</div>}
                        {modalSuccess && (
                            <div className={styles.modalSuccess}>{modalSuccess}</div>
                        )}

                        <input
                            type="password"
                            placeholder="Contraseña actual"
                            value={pwActual}
                            onChange={(e) => setPwActual(e.target.value)}
                            autoComplete="current-password"
                            disabled={bloquearModal}
                        />
                        <input
                            type="password"
                            placeholder="Nueva contraseña"
                            value={pwNueva}
                            onChange={(e) => setPwNueva(e.target.value)}
                            autoComplete="new-password"
                            disabled={bloquearModal}
                        />
                        <input
                            type="password"
                            placeholder="Confirmar nueva contraseña"
                            value={pwConfirm}
                            onChange={(e) => setPwConfirm(e.target.value)}
                            autoComplete="new-password"
                            disabled={bloquearModal}
                        />

                        <div className={styles.modalButtons}>
                            <button onClick={onGuardarDatosPropios} disabled={guardando || bloquearModal}>
                                {guardando ? "Guardando..." : "Guardar"}
                            </button>
                            <button
                                className={styles.btnCancelar}
                                onClick={() => {
                                    if (bloquearModal) return;
                                    setPwError("");
                                    setModalSuccess("");
                                    setPwActual("");
                                    setPwNueva("");
                                    setPwConfirm("");
                                    setModalOpen(false);
                                }}
                                disabled={guardando || bloquearModal}
                            >
                                Cancelar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
