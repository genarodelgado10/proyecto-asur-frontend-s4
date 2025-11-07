import {obtainUserAuth, isUserAuth} from "@/api/authService.ts"
import { useEffect, useState } from "react";
import type { Usuario } from "@/types/UsuarioResponse";
export default function MenuPrincipal(){
    const [user, setUser] = useState<Usuario | null>(null);
    const [validar, setValidar] = useState<boolean | null>(null);


    useEffect(()=>{
        const fetchUser = async () =>{
            const usuario = await obtainUserAuth();
            setUser(usuario);
        };
        fetchUser();

        const checkAuth = async () => {
            const isAuth = await isUserAuth();
            setValidar(isAuth);
        };
        checkAuth();
    }, []);
    return(
        <>
        <h1>Este es el menu principal</h1>
        {user ? (
            <p>Bienvenido {user.priNombre}</p>
        ):(
            <p>Cargando usuario...</p>
        )}
        {validar !== null ? (
            <p>{validar ? "Usuario autenticado" : "Usuario no autenticado"}</p>
        ):(
            <p>Esperando...</p>
        )}
        </>
    );
}