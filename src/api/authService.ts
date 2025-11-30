import type {Usuario} from "@/types/UsuarioResponse.ts"

const BASE_URL = import.meta.env.VITE_API_BASE;



export async function isUserAuth(): Promise<boolean> {
    const res = await fetch(`${BASE_URL}/auth/validate`, {
        method: "GET",
        credentials: "include",
    });
    return res.ok;
}
export async function obtainUserAuth(): Promise <Usuario | null> {
    const res = await fetch(`${BASE_URL}/auth/getUser`, {
        method: "GET",
        credentials: "include",
    });
    if(!res.ok){
        console.warn("Error al obtener usuario:", res.status);
        return null;
    }
    const user: Usuario = await res.json();
    return user;
}
export async function logout(): Promise<void>{
    try{
        await fetch(`${BASE_URL}/auth/logout`, {
            method: "POST",
            credentials: "include",
        });
    } catch (error){
        console.error("Error al cerrar sesion:", error);
    }
}
