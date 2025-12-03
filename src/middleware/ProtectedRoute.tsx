import {useEffect, useState} from "react";
import type {ReactElement} from "react";
import {Navigate} from "react-router-dom";
import {isUserAuth, obtainUserAuth} from "@/api/authService";
import styles from "./ProtectedRoute.module.css"

interface ProtectedRouteProps {
    element: ReactElement;
    roles?: string[];
}
export default function ProtectedRoute({ element, roles}: ProtectedRouteProps) {
    const [authorized,setAuthorized] = useState<boolean | null>(null);
      const [userRole, setUserRole] = useState<string | null>(null);
    useEffect(() => {
      const MIN_LOADING_TIME = 700;

        const checkAuth = async () => {
            const start = performance.now();
            try{
                const valid = await isUserAuth();
                if(!valid){
                    setAuthorized(false)
                    return;
                } else {
                    const user = await obtainUserAuth();
                    if(!user){
                        setAuthorized(false);
                        return;
                    }
                const elapsed = performance.now() - start;
                const remaining = MIN_LOADING_TIME - elapsed;

                setTimeout(() => {
                    setUserRole(user.tipoUsuario);
                    setAuthorized(true);
                }, remaining > 0 ? remaining : 0);
                }
            } catch {
                setAuthorized(false);
            }
        };

        checkAuth();
    }, []);

    if(authorized === null){
        return <div className={styles.div}>
            <img src="/android-chrome-512x512.png" className={styles.logo}/>
            </div>;
    }
      if (!authorized) {
    return <Navigate to="/login" replace />;
    }
      if (roles && !roles.includes(userRole || "")) {
        return <Navigate to="/error/unauthorized" replace />;
    }
    return element;
}