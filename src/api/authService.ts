import type {Usuario} from "@/types/UsuarioResponse.ts"


export async function isUserAuth(): Promise<boolean> {
    const res = await fetch("http://localhost:8080/auth/validate", {
        method: "GET",
        credentials: "include",
    });
    return res.ok;
}
export async function obtainUserAuth(): Promise <Usuario | null> {
    const res = await fetch("http://localhost:8080/auth/getUser", {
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
        await fetch("http://localhost:8080/auth/logout", {
            method: "POST",
            credentials: "include",
        });
    } catch (error){
        console.error("Error al cerrar sesion:", error);
    }
}
