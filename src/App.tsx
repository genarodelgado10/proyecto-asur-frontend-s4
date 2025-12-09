import { Routes, Route,useLocation } from "react-router-dom";
import ProtectedRoute from "./middleware/ProtectedRoute";


import LoginPage from "./pages/login/LoginPage";
import PasswordReset from "./pages/passwordRestart/PasswordRestart";
import CreateUser from "./pages/CreateUser/CreateUser";
import MenuPrincipal from "./pages/MenuPrincipal/MenuPrincipal";
import CreateSpace from "./pages/CreateSpace/CreateSpace";
import CreatedSpace from "./pages/CreateSpace/Created";
import MenuEspacios from "./pages/Spaces/MenuEspacios";
import ReserveSpace from "./pages/Spaces/ReserveSpace";
import DatosPropios from "./pages/DatosPropios/DatosPropios.tsx";
import UsuariosListadoPage from "./pages/ListUsers/UsuariosListadoPage";
import Created from "./pages/CreateUser/Created";
import TokenValidate from "./pages/passwordRestart/TokenValidate";
import NewPassword from "./pages/passwordRestart/NewPassword";
import Inicial from "./pages/inicial/Inicial";
import Unauthorized from "./pages/error/Unauthorized/Unauthorized";
import Me from "./pages/Me/Me";
import Sessionended from "./pages/error/ended-session/Ended-session";

// --- Profiles ---
import ProfilesMenu from "./pages/Profiles/ProfilesMenu";
import ProfilesCreate from "./pages/Profiles/ProfilesCreate";
import ProfilesList from "./pages/Profiles/ProfilesList";
import ProfilesEdit from "./pages/Profiles/ProfilesEdit";

import EspaciosListadoPage from "./pages/Spaces/EspaciosListadoPage";
import ReservasListadoPage from "./pages/Spaces/ReserveListadoPage";


// --- Profiles Access Functionalities ---
import ProfilesAccessMenu from "./pages/Profiles/Access-Functionalities/ProfilesAccessMenu";
import ProfilesAccessAssign from "./pages/Profiles/Access-Functionalities/ProfilesAccessAssign";
import ProfilesAccessList from "./pages/Profiles/Access-Functionalities/ProfilesAccessList";

// --- Functionalities ---
import FunctionalitiesMenu from "./pages/Functionalities/FunctionalitiesMenu";
import FunctionalitiesCreate from "./pages/Functionalities/FunctionalitiesCreate";
import FunctionalitiesList from "./pages/Functionalities/FunctionalitiesList";
import FunctionalitiesEdit from "./pages/Functionalities/FunctionalitiesEdit";

// --- Activities ---
import MenuActivity from './pages/Activities/MenuActivity.tsx';
import CreateActivity from './pages/Activities/CreateActivity';
import ListActivity from "./pages/Activities/ListActivity.tsx";

// --- Auditoria ---
import AuditMenu from "./pages/Audit/AuditMenu";
import AuditList from "./pages/Audit/AuditList";


import "./index.css";
import InscriptionList from "./pages/Activities/Inscription/InscriptionList.tsx";
import Details from "./pages/Activities/Inscription/Details.tsx";
import CreateInscription from "./pages/Activities/Inscription/CreateInscription.tsx";
import InscriptionListADM from "./pages/Activities/Inscription/InscriptionListADM.tsx";
import Layout from "./components/FramerMotion/Layout.tsx";

export default function App() {
  const location = useLocation();
  return (
      <Layout>
        <Routes location={location} key={location.pathname}>

        {/* comunes */}
        <Route path="/" element={<Inicial />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/reset/ingresar" element={<PasswordReset />} />
        <Route path="/register" element={<CreateUser />} />
        <Route path="/home" element={<ProtectedRoute element={<MenuPrincipal/>}/>} />
        <Route path="/user/info" element={<ProtectedRoute element={<Me/>}/>}/>

        {/* espacios (develop) */}

        <Route path="/spaces/menu" element={<ProtectedRoute element={<MenuEspacios/>}/> } />
        <Route path="/spaces/create" element={<ProtectedRoute element={<CreateSpace />} roles={["ADMIN", "AUXILIAR_ADMINISTRATIVO"]}/>} />
        <Route path="/spaces/finish" element={<ProtectedRoute element={<CreatedSpace />} roles={["ADMIN", "AUXILIAR_ADMINISTRATIVO"]}/>} />
        <Route  path="/spaces/list"  element={<ProtectedRoute element={<EspaciosListadoPage />}  roles={["ADMIN", "AUXILIAR_ADMINISTRATIVO"]}/>}/>

        {/* Reserva Espacios */}
        <Route path="/spaces/reservations/create" element={<ReserveSpace />} />
        <Route path="/spaces/reservations" element={<ProtectedRoute element={<ReservasListadoPage />} roles={["ADMIN", "AUXILIAR_ADMINISTRATIVO", "SOCIO", "NO_SOCIO"]}/>}/>

        {/* registro y errores */}
        <Route path="/register/finish" element={<Created />} />
        <Route path="/reset/token" element={<TokenValidate />} />
        <Route path="/reset/end" element={<NewPassword />} />
        <Route path="/error/unauthorized" element={<Unauthorized />} />
        <Route path="/error/expired" element={<Sessionended />} />

          {/* registro y errores */}
          <Route path="/register/finish" element={<Created />} />
          <Route path="/reset/token" element={<TokenValidate />} />
          <Route path="/reset/end" element={<NewPassword />} />
          <Route path="/error/unauthorized" element={<Unauthorized />} />
          <Route path="/error/expired" element={<Sessionended />} />

          {/* usuarios (usa siempre la misma ruta) */}
          <Route path="/user/list" element={<ProtectedRoute element={<UsuariosListadoPage />} roles={["ADMIN", "AUXILIAR_ADMINISTRATIVO"]}/>} />
          <Route path="/user/data" element={<ProtectedRoute element={<DatosPropios/>} />} />


          {/* perfiles */}
          <Route path="/profiles" element={<ProtectedRoute element={<ProfilesMenu />} roles={["ADMIN"]}/>} />
          <Route path="/profiles/new" element={<ProtectedRoute element={<ProfilesCreate />} roles={["ADMIN"]}/>} />
          <Route path="/profiles/list" element={<ProtectedRoute element={<ProfilesList />} roles={["ADMIN"]}/>} />
          <Route path="/profiles/:id/edit" element={<ProtectedRoute element={<ProfilesEdit />} roles={["ADMIN"]}/>} />

          {/* accesos de funcionalidades */}
          <Route path="/profiles/access" element={<ProtectedRoute element={<ProfilesAccessMenu />} roles={["ADMIN"]}/>} />
          <Route path="/profiles/access/assign" element={<ProtectedRoute element={<ProfilesAccessAssign />} roles={["ADMIN"]}/>} />
          <Route path="/profiles/access/list" element={<ProtectedRoute element={<ProfilesAccessList />} roles={["ADMIN"]}/>} />

          {/* funcionalidades */}
          <Route path="/functionalities" element={<ProtectedRoute element={<FunctionalitiesMenu />} roles={["ADMIN"]}/>} />
          <Route path="/functionalities/new" element={<ProtectedRoute element={<FunctionalitiesCreate />} roles={["ADMIN"]}/>} />
          <Route path="/functionalities/list" element={<ProtectedRoute element={<FunctionalitiesList />} roles={["ADMIN"]}/>} />
          <Route path="/functionalities/:id/edit" element={<ProtectedRoute element={<FunctionalitiesEdit />} roles={["ADMIN"]}/>} />

          {/* actividad */}
          <Route path="/activity" element={<ProtectedRoute element={<MenuActivity />}/>} />
          <Route path="/activity/create" element={<ProtectedRoute element={<CreateActivity />} roles={["ADMIN", "AUXILIAR_ADMINISTRATIVO"]}/>} />
          <Route path="/activity/inscription/create" element={<ProtectedRoute element={<CreateInscription />}/>}/>
          <Route path="/activity/inscription/list" element={<ProtectedRoute element={<InscriptionListADM />} roles={["ADMIN", "AUXILIAR_ADMINISTRATIVO"]}/>}/>
          <Route path="/activity/list" element={<ProtectedRoute element={<ListActivity />}/>} />
          <Route path="/activity/inscription/me" element={<ProtectedRoute element={<InscriptionList/>}/>}/>
          <Route path="/activity/inscription/info" element={<ProtectedRoute element={<Details/>}/>}/>


          {/* auditoría */}
          <Route path="/audit" element={<ProtectedRoute element={<AuditMenu />} roles={["ADMIN"]} />} />
          <Route path="/audit/menu" element={<ProtectedRoute element={<AuditMenu />} roles={["ADMIN"]} />} />
          <Route path="/audit/list" element={<ProtectedRoute element={<AuditList />} roles={["ADMIN"]} />} />




        </Routes>
      </Layout>
  );
}