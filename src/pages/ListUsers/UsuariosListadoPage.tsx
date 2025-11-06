import React, { useEffect, useState } from "react";
import styles from "./UsuariosListadoPage.module.css";

interface Usuario {
    id: number;
    priNombre: string;
    segNombre: string;
    priApellido: string;
    segApellido: string;
    tipoUsuario: string;
    correo: string;
    estado: boolean;
}

const API_URL = "http://localhost:8080/usuarios/listar";

const UsuariosList: React.FC = () => {
    const [usuarios, setUsuarios] = useState<Usuario[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchUsuarios = async () => {
        try {
            const res = await fetch(API_URL, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                },
            });
            if (!res.ok) throw new Error("Error al obtener usuarios");
            const data = await res.json();
            setUsuarios(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsuarios();
    }, []);

    if (loading) return <p className={styles.loading}>Cargando usuarios...</p>;
    if (error) return <p className={styles.error}>{error}</p>;

    return (
        <div className={styles.container}>
            <h2 className={styles.title}>Listado de Usuarios</h2>
            <table className={styles.table}>
                <thead>
                <tr>
                    <th>ID</th>
                    <th>Nombre completo</th>
                    <th>Correo</th>
                    <th>Tipo</th>
                    <th>Estado</th>
                </tr>
                </thead>
                <tbody>
                {usuarios.map((u) => (
                    <tr key={u.id}>
                        <td>{u.id}</td>
                        <td>
                            {u.priNombre} {u.segNombre} {u.priApellido} {u.segApellido}
                        </td>
                        <td>{u.correo}</td>
                        <td>{u.tipoUsuario}</td>
                        <td className={u.estado ? styles.activo : styles.inactivo}>
                            {u.estado ? "Activo" : "Inactivo"}
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
};

export default UsuariosList;