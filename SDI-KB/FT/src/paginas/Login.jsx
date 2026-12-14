
import React, { useState } from 'react';
import axiosInstance from '../api/axiosInstance';

function Login({ onLoginSuccess }) {
    const [usuario, setUsuario] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(false);

    const comprobarSesion = async (e) => {
        e.preventDefault();

        setError('');
        setCargando(true);

        try {
            const res = await axiosInstance.post('/usuario/Login', {
                usuario,
                password
            });

            localStorage.setItem('token', res.data.token);
            localStorage.setItem(
                'usuario',
                JSON.stringify(res.data.usuario)
            );

            if (onLoginSuccess) {
                onLoginSuccess(res.data.usuario);
            }

        } catch (err) {

            const estado = err.response?.status;

            if (estado === 400 || estado === 401) {
                setError('Validar datos ingresados.');
            } else {
                setError('No fue posible iniciar sesión. Intenta nuevamente.');
            }

        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="flex bg-blue-600 h-screen justify-center">
            <div className="self-center w-150 shadow-lg bg-white rounded-xl h-100">

                <div className="flex justify-center">
                    <img src="/img/LOGO.png" alt="Logo" />
                </div>

                <hr className="ml-5 mr-5 border-2 rounded-4xl" />

                <form onSubmit={comprobarSesion} className="text-2xl mt-5 m-2">

                    <label>Usuario:</label>

                    <input
                        type="text"
                        className="bg-mist-200 w-full rounded-2xl p-2 mb-3"
                        value={usuario}
                        onChange={(e) => setUsuario(e.target.value)}
                        required
                        placeholder="Ingresa usuario..."
                    />

                    <label>Contraseña:</label>

                    <input
                        type="password"
                        className="bg-mist-200 w-full rounded-2xl p-2"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        placeholder="Ingresa contraseña..."
                    />

                    <button
                        type="submit"
                        disabled={cargando}
                        className="bg-blue-800 p-2 rounded-2xl mt-5 w-full cursor-pointer text-white hover:bg-blue-600 border-2 disabled:opacity-50"
                    >
                        {cargando ? 'Validando...' : 'Iniciar sesión'}
                    </button>

                </form>

                {error && (
                    <p className="text-center text-red-700 text-xl mt-5">
                        {error}
                    </p>
                )}

            </div>
        </div>
    );
}

export default Login;
