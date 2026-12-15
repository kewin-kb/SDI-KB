
import React, { useEffect, useState } from 'react';

import Login from './paginas/Login';
import BarraNavegacion from './componentes/navegacion';

import Dashboard from './paginas/dashboard';
import Inventario from './paginas/inventario';
import Colaborador from './paginas/colaborador';
import Configuracion from './paginas/configuracion';
import Informes from './paginas/informes';

import {
    BrowserRouter,
    Route,
    Routes,
    Navigate
} from 'react-router-dom';

function App() {

    const [usuario, setUsuario] = useState(null);
    const [cargando, setCargando] = useState(true);

    // Verificar sesión almacenada
    useEffect(() => {

        const token = localStorage.getItem('token');
        const userStored = localStorage.getItem('usuario');

        if (token && userStored) {
            try {
                setUsuario(JSON.parse(userStored));
            } catch (error) {
                localStorage.removeItem('token');
                localStorage.removeItem('usuario');
                setUsuario(null);
            }
        } else {
            localStorage.removeItem('token');
            localStorage.removeItem('usuario');
            setUsuario(null);
        }

        setCargando(false);

    }, []);

    // Cerrar sesión
    const cerrarSesion = () => {

        localStorage.removeItem('token');
        localStorage.removeItem('usuario');

        setUsuario(null);
    };

    // Cargando aplicación
    if (cargando) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <p>Cargando...</p>
            </div>
        );
    }

    return (
        <BrowserRouter>

            <Routes>

                {/* LOGIN */}
                <Route
                    path="/login"
                    element={
                        usuario
                            ? <Navigate to="/" replace />
                            : <Login onLoginSuccess={(u) => setUsuario(u)} />
                    }
                />

                {/* RUTAS PRIVADAS */}
                <Route
                    path="/"
                    element={
                        usuario
                            ? (
                                <BarraNavegacion
                                    usuario={usuario}
                                    cerrarSesion={cerrarSesion}
                                />
                            )
                            : <Navigate to="/login" replace />
                    }
                >

                    <Route index element={<Dashboard />} />

                    <Route path="inventario" element={<Inventario />} />

                    <Route path="colaborador" element={<Colaborador />} />

                    <Route path="configuracion" element={<Configuracion />} />

                    <Route path="informes" element={<Informes />} />

                    <Route path="*" element={<Navigate to="/" replace />} />

                </Route>

                {/* RUTAS NO ENCONTRADAS */}
                <Route
                    path="*"
                    element={<Navigate to={usuario ? "/" : "/login"} replace />}
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;
