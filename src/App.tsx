import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginPage from './pages/login/LoginPage'
import PasswordReset from './pages/passwordRestart/PasswordRestart'
import CreateUser from './pages/CreateUser/CreateUser'
import MenuPrincipal from './pages/MenuPrincipal/MenuPrincipal';
import CreateSpace from './pages/CreateSpace/CreateSpace';
import CreatedSpace from './pages/CreateSpace/Created';
import MenuEspacios from './pages/Spaces/MenuEspacios';
import "./index.css";

import Created from "./pages/CreateUser/Created";
// import NewSocio from "./pages/CreateUser/NewSocio";
import TokenValidate from "./pages/passwordRestart/TokenValidate";
import NewPassword from "./pages/passwordRestart/NewPassword";
import Inicial from "./pages/inicial/Inicial";
import Unauthorized from "./pages/error/Unauthorized/Unauthorized";
import Sessionended from "./pages/error/ended-session/Ended-session";

import ProfilesMenu from "./pages/Profiles/ProfilesMenu";
import ProfilesCreate from "./pages/Profiles/ProfilesCreate";
import ProfilesList from "./pages/Profiles/ProfilesList";
import ProfilesEdit from "./pages/Profiles/ProfilesEdit";

import ProfilesAccessMenu from "./pages/Profiles/Access-Functionalities/ProfilesAccessMenu";
import ProfilesAccessAssign from "./pages/Profiles/Access-Functionalities/ProfilesAccessAssign";
import ProfilesAccessList from "./pages/Profiles/Access-Functionalities/ProfilesAccessList";


import FunctionalitiesMenu from "./pages/Functionalities/FunctionalitiesMenu";
import FunctionalitiesCreate from "./pages/Functionalities/FunctionalitiesCreate";
import FunctionalitiesList from "./pages/Functionalities/FunctionalitiesList";
import FunctionalitiesEdit from "./pages/Functionalities/FunctionalitiesEdit";


import UsuariosListadoPage from "./pages/ListUsers/UsuariosListadoPage";
import ProtectedRoute from "./middleware/ProtectedRoute";




export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* comunes */}
        <Route path="/" element={<Inicial />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/reset/ingresar" element={<PasswordReset />} />
        <Route path="/register" element={<CreateUser />} />
        <Route path="/home" element={<ProtectedRoute element={<MenuPrincipal/>}/>} />

      <Route path="/spaces/menu" element={<MenuEspacios />} />

        {/* espacios (develop) */}
        <Route path="/spaces/create" element={<ProtectedRoute element={<CreateSpace />} roles={["ADMIN", "AUXILIAR_ADMINISTRATIVO"]}/>} />
        <Route path="/spaces/finish" element={<ProtectedRoute element={<CreatedSpace />} roles={["ADMIN", "AUXILIAR_ADMINISTRATIVO"]}/>} />

        {/* registro y errores */}
        <Route path="/register/finish" element={<Created />} />
        <Route path="/reset/token" element={<TokenValidate />} />
        <Route path="/reset/end" element={<NewPassword />} />
        <Route path="/error/unauthorized" element={<Unauthorized />} />
        <Route path="/error/expired" element={<Sessionended />} />

        {/* perfiles (feature/perfil) */}
        <Route path="/profiles" element={<ProfilesMenu />} />
        <Route path="/profiles/new" element={<ProfilesCreate />} />
        <Route path="/profiles/list" element={<ProfilesList />} />
        <Route path="/profiles/:id/edit" element={<ProfilesEdit />} />

        {/* accesos de funcionalidades */}
        <Route path="/profiles/access" element={<ProfilesAccessMenu />} />
        <Route path="/profiles/access/assign" element={<ProfilesAccessAssign />} />
        <Route path="/profiles/access/list" element={<ProfilesAccessList />} />

        {/* funcionalidades */}
        <Route path="/functionalities" element={<FunctionalitiesMenu />} />
        <Route path="/functionalities/new" element={<FunctionalitiesCreate />} />
        <Route path="/functionalities/list" element={<FunctionalitiesList />} />
        <Route path="/functionalities/:id/edit" element={<FunctionalitiesEdit />} />


        {/* usuarios (usa siempre la misma ruta) */}
        <Route path="/usuariosListado" element={<ProtectedRoute element={<UsuariosListadoPage />} roles={["ADMIN", "AUXILIAR_ADMINISTRATIVO"]}/>} />
      </Routes>
    </BrowserRouter>
  );
}