import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";

import LoginPage from "./pages/login/LoginPage";
import PasswordReset from "./pages/passwordRestart/PasswordRestart";
import CreateUser from "./pages/CreateUser/CreateUser";
import MenuPrincipal from "./pages/MenuPrincipal/MenuPrincipal";
import Created from "./pages/CreateUser/Created";
import TokenValidate from "./pages/passwordRestart/TokenValidate";
import NewPassword from "./pages/passwordRestart/NewPassword";
import Inicial from "./pages/inicial/Inicial";
import Unauthorized from "./pages/error/Unauthorized/Unauthorized";
import Sessionended from "./pages/error/ended-session/Ended-session";

import ProfilesMenu from "./pages/Profiles/ProfilesMenu";
import ProfilesCreate from "./pages/Profiles/ProfilesCreate";
import ProfilesList from "./pages/Profiles/ProfilesList";
import ProfilesEdit from "./pages/Profiles/ProfilesEdit";

// ✅ OJO: carpeta correcta es ListUsers (sin 's' después de List)
import UsuariosListadoPage from "./pages/ListUsers/UsuariosListadoPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Inicial />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/reset/ingresar" element={<PasswordReset />} />
        <Route path="/register" element={<CreateUser />} />
        <Route path="/home" element={<MenuPrincipal />} />
        <Route path="/register/finish" element={<Created />} />
        <Route path="/reset/token" element={<TokenValidate />} />
        <Route path="/reset/end" element={<NewPassword />} />
        <Route path="/error/unauthorized" element={<Unauthorized />} />
        <Route path="/error/expired" element={<Sessionended />} />

        <Route path="/profiles" element={<ProfilesMenu />} />
        <Route path="/profiles/new" element={<ProfilesCreate />} />
        <Route path="/profiles/list" element={<ProfilesList />} />
        <Route path="/profiles/:id/edit" element={<ProfilesEdit />} />

        <Route path="/usuariosListado" element={<UsuariosListadoPage />} />
      </Routes>
    </BrowserRouter>
  );
}
