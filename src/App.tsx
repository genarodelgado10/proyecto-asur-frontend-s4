import { BrowserRouter, Routes, Route } from "react-router-dom";

import LoginPage from "./pages/login/LoginPage";
import PasswordReset from "./pages/passwordRestart/PasswordRestart";
import CreateUser from "./pages/CreateUser/CreateUser";
import MenuPrincipal from "./pages/MenuPrincipal/MenuPrincipal";
import CreateSpace from "./pages/CreateSpace/CreateSpace";
import CreatedSpace from "./pages/CreateSpace/Created";
import MenuEspacios from "./pages/Spaces/MenuEspacios";

import Created from "./pages/CreateUser/Created";
import TokenValidate from "./pages/passwordRestart/TokenValidate";
import NewPassword from "./pages/passwordRestart/NewPassword";
import Inicial from "./pages/inicial/Inicial";
import Unauthorized from "./pages/error/Unauthorized/Unauthorized";
import Sessionended from "./pages/error/ended-session/Ended-session";

// --- Profiles ---
import ProfilesMenu from "./pages/Profiles/ProfilesMenu";
import ProfilesCreate from "./pages/Profiles/ProfilesCreate";
import ProfilesList from "./pages/Profiles/ProfilesList";
import ProfilesEdit from "./pages/Profiles/ProfilesEdit";

// --- Profiles Access Functionalities ---
import ProfilesAccessMenu from "./pages/Profiles/Access-Funcionalities/ProfilesAccessMenu";
import ProfilesAccessAssign from "./pages/Profiles/Access-Funcionalities/ProfilesAccessAssign";
import ProfilesAccessList from "./pages/Profiles/Access-Funcionalities/ProfilesAccessList";

// --- Functionalities ---
import FunctionalitiesMenu from "./pages/Functionalities/FunctionalitiesMenu";
import FunctionalitiesCreate from "./pages/Functionalities/FunctionalitiesCreate";

import "./index.css";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* inicio */}
        <Route path="/" element={<Inicial />} />

        {/* login */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/password-reset" element={<PasswordReset />} />
        <Route path="/passwordreset/token" element={<TokenValidate />} />
        <Route path="/passwordreset/newpassword" element={<NewPassword />} />

        {/* errores */}
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="/session-ended" element={<Sessionended />} />

        {/* usuarios */}
        <Route path="/users/create" element={<CreateUser />} />
        <Route path="/users/created" element={<Created />} />

        {/* espacios */}
        <Route path="/spaces/menu" element={<MenuEspacios />} />
        <Route path="/spaces/create" element={<CreateSpace />} />
        <Route path="/spaces/created" element={<CreatedSpace />} />

        {/* perfiles (feature/perfil) */}
        <Route path="/profiles" element={<ProtectedRoute element={<ProfilesMenu/>} roles={["ADMIN"]}/>} />
        <Route path="/profiles/new" element={<ProtectedRoute element={<ProfilesCreate/>} roles={["ADMIN"]}/>} />
        <Route path="/profiles/list" element={<ProtectedRoute element={<ProfilesList/>} roles={["ADMIN"]}/>} />
        <Route path="/profiles/:id/edit" element={<ProtectedRoute element={<ProfilesEdit/>} roles={["ADMIN"]}/>} />

        {/* funcionalidades */}
        <Route path="/functionalities" element={<ProtectedRoute element={<FunctionalitiesMenu/>} roles={["ADMIN"]}/>} />
        <Route path="/functionalities/new" element={<ProtectedRoute element={<FunctionalitiesCreate/>} roles={["ADMIN"]}/>} />
        <Route path="/functionalities/list" element={<ProtectedRoute element={<FunctionalitiesList/>} roles={["ADMIN"]}/>} />
        <Route path="/functionalities/:id/edit" element={<ProtectedRoute element={<FunctionalitiesEdit/>} roles={["ADMIN"]}/>} />

      </Routes>
    </BrowserRouter>
  );
}