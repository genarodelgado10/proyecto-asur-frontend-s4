export async function isUserInfo(): Promise<boolean> {
    const res = await fetch("http://localhost:8080/auth/validate", {
        method: "GET",
        credentials: "include",
    });
    return res.ok;
}