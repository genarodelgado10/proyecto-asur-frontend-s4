import styles from "./UserList.module.css"
import {useState, useEffect} from "react"

interface Usuario{
    id: number;
    priNombre: string;
    segNombre: string;
    priApellido: string;
    segApellido: string;
    tipoDocumento: string;
    documento: string;
    fechaNacimiento: string;
    tipoUsuario: string;
    correo: string;
    estado: boolean;
}

export default function UserList(){
    const [pagina, setPagina] = useState("0");
    const[usuarios, setUsuarios] = useState<Usuario[]>([]);

    useEffect(()=>{ 
            fetch("http://localhost:8080/usuarios/listar?page=0&size=20", {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pbkBhZG1pbi5jb20iLCJyb2xlcyI6WyJST0xFX0FETUlOIl0sImlhdCI6MTc2MjM3MzMyMSwiZXhwIjoxNzYyMzkxMzIxfQ.euJb2j6ZKP23aWHxOrGSXlbtsSKKqCd87s8SgGgFIx4"
                },

    }).then(res => res.json()).then(data => setUsuarios(data)).catch(err => console.error("Error", err));
    },[])


    return(
        <>
        <h3 className={styles.h3}>Usuarios</h3>
        <div className={styles.div}>
        <table className={styles.table}>
            <thead>
                <tr className={styles.tr}>
                    <th>Nombre completo</th>
                    <th>Tipo De Documento</th>
                    <th>Documento</th>
                    <th>Fecha de Nacimiento</th>
                    <th>Tipo de Usuario</th>
                    <th>Correo</th>
                </tr>
            </thead>
            <tbody>
                {usuarios.map((usuario) => (
                    <tr key={usuario.id}>
                        <td>{`${usuario.priNombre ?? ""} ${usuario.segNombre ?? ""} ${usuario.priApellido ?? ""} ${usuario.segApellido ?? ""}`.trim()}</td>
                        <td>{usuario.tipoDocumento}</td>
                        <td>{usuario.documento}</td>
                        <td>{usuario.fechaNacimiento}</td>
                        <td>{usuario.tipoUsuario}</td>
                        <td>{usuario.correo}</td>
                    
                    </tr>
                ))}
            </tbody>
        </table>
        </div>
        
        {/* <div className={styles.listado}>
            <p>Nombre Completo</p>
            <p>Tipo de Documento</p>
            <p>Documento</p>
            <p>Correo</p>
        </div> */}
        </>
    );
}
