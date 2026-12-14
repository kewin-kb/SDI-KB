import React, { useEffect, useState } from "react";

import {
    NavLink,
    Outlet,
    useNavigate,
    useLocation
} from "react-router-dom";

import {
    SlArrowLeft,
    SlArrowDown
} from "react-icons/sl";

import {
    IoHome,
    IoSettings
} from "react-icons/io5";

import { MdOutlineInventory } from "react-icons/md";
import { FaRegCircleUser } from "react-icons/fa6";
import { PiSignOutBold } from "react-icons/pi";

function BarraNavegacion({ cerrarSesion }) {

    const [open, setOpen] = useState(true);
    const [inventarioAbierto, setInventarioAbierto] = useState(false);

    const navegacion = useNavigate();
    const location = useLocation();

    // Detectar si estamos dentro de inventario
    const estaEnInventario = location.pathname.startsWith("/inventario");

    // Abrir automáticamente el submenú cuando estamos en inventario
    useEffect(() => {
        if (estaEnInventario) {
            setInventarioAbierto(true);
        }
    }, [estaEnInventario]);

    // Opciones de navegación
    const menus = [
        {
            titulo: "Dashboard",
            icono: <IoHome />,
            enlace: "/",
            end: true
        },
        {
            titulo: "Inventario",
            icono: <MdOutlineInventory />,
            enlace: "/inventario",
            submenu: [
                {
                    titulo: "Computadores",
                    enlace: "/inventario/computadores"
                },
                {
                    titulo: "Monitores",
                    enlace: "/inventario/monitores"
                },
                {
                    titulo: "Celulares",
                    enlace: "/inventario/celulares"
                },
                {
                    titulo: "Impresoras",
                    enlace: "/inventario/impresoras"
                },
                {
                    titulo: "Servidores",
                    enlace: "/inventario/servidores"
                }
            ]
        },
        {
            titulo: "Colaboradores",
            icono: <FaRegCircleUser />,
            enlace: "/colaborador"
        },
        {
            titulo: "Configuración",
            icono: <IoSettings />,
            enlace: "/configuracion"
        }
    ];

    // Cerrar sesión
    const cerrarSesionClick = () => {
        cerrarSesion();
        navegacion("/login", { replace: true });
    };

    return (

        <div className="flex min-h-screen bg-gray-100">

            {/* ================================== */}
            {/* BARRA LATERAL */}
            {/* ================================== */}

            <aside
    className={`
        bg-blue-700
        text-white
        h-screen
        flex
        flex-col
        shrink-0
        relative
        duration-300
        ${open ? "w-64" : "w-20"}
    `}
>

                {/* BOTÓN CONTRAER */}

                <button
                    onClick={() => setOpen(!open)}
                    className="
                        absolute
                        -right-3
                        top-9
                        z-10
                        bg-white
                        text-blue-800
                        border-2
                        border-blue-800
                        rounded-full
                        p-1
                        cursor-pointer
                        shadow
                    "
                    title={open ? "Contraer menú" : "Expandir menú"}
                >
                    <SlArrowLeft
                        className={`text-lg duration-300 ${
                            !open ? "rotate-180" : ""
                        }`}
                    />
                </button>


                {/* LOGO */}

                <div className="h-24 flex items-center justify-center border-b border-blue-500 px-3">

                    {open ? (

                        <img
                            src="/img/LOGO1.png"
                            alt="SDI-KB"
                            className="max-h-16 max-w-full object-contain brightness-0 invert"
                        />

                    ) : (

                        <img
                            src="/img/LOGO1.png"
                            alt="SDI-KB"
                            className="w-12 object-contain brightness-0 invert"
                        />

                    )}

                </div>


                {/* MENÚ PRINCIPAL */}

               <nav className="flex-1 py-5 pl-2 pr-0 overflow-y-auto flex flex-col justify-center">

                    <ul className="space-y-2">

                        {menus.map((menu) => (

                            <li key={menu.titulo}>

                                <div className="flex items-center">

                                    {/* ENLACE PRINCIPAL */}

                                    <NavLink
                                        to={menu.enlace}
                                        end={menu.end ?? false}
                                        title={!open ? menu.titulo : ""}
                                        className={({ isActive }) => `
                                            flex
                                            items-center
                                            gap-3
                                            p-3
                                            rounded-r-none
                                            rounded-l-3xl
                                            flex-1
                                            min-w-0
                                            duration-200
                                            ${
                                                isActive
                                                    ? "bg-white text-blue-800 font-bold shadow"
                                                    : "text-white hover:bg-blue-600"
                                            }
                                            ${!open ? "justify-center" : ""}
                                        `}
                                    >

                                        <span className="text-2xl shrink-0">
                                            {menu.icono}
                                        </span>

                                        {open && (
                                            <span className="text-sm font-medium truncate">
                                                {menu.titulo}
                                            </span>
                                        )}

                                    </NavLink>


                                    {/* FLECHA DEL SUBMENÚ */}

                                    {menu.submenu && open && (

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setInventarioAbierto(!inventarioAbierto)
                                            }
                                            className="p-2 hover:bg-blue-600 rounded-lg"
                                            title="Mostrar categorías"
                                        >

                                            <SlArrowDown
                                                className={`duration-300 ${
                                                    inventarioAbierto
                                                        ? "rotate-180"
                                                        : ""
                                                }`}
                                            />

                                        </button>

                                    )}

                                </div>


                                {/* SUBMENÚ INVENTARIO */}

                                {menu.submenu && open && inventarioAbierto && (

                                    <ul className="ml-8 mt-2 pl-4 border-l-2 border-blue-400 space-y-1">

                                        {menu.submenu.map((sub) => (

                                            <li key={sub.enlace}>

                                                <NavLink
    to={menu.enlace}
    end={menu.end ?? false}
    title={!open ? menu.titulo : ""}
    className={({ isActive }) => `
        flex
        items-center
        gap-3
        p-3
        w-full
        duration-200
        rounded-l-xl
        rounded-r-4xl
        ${
            isActive
                ? "bg-white text-blue-800 font-bold"
                : "text-white hover:bg-blue-600"
        }
        ${!open ? "justify-center" : ""}
    `}
>

                                                    {sub.titulo}

                                                </NavLink>

                                            </li>

                                        ))}

                                    </ul>

                                )}

                            </li>

                        ))}

                    </ul>

                </nav>


                {/* CERRAR SESIÓN */}

                <div className="p-3 border-t border-blue-500">

                    <button
                        onClick={cerrarSesionClick}
                        title={!open ? "Cerrar sesión" : ""}
                        className={`
                            w-full
                            flex
                            items-center
                            gap-3
                            p-3
                            rounded-lg
                            bg-white
                            text-blue-800
                            font-bold
                            hover:bg-gray-200
                            duration-200
                            cursor-pointer
                            ${!open ? "justify-center" : "justify-center"}
                        `}
                    >

                        <PiSignOutBold className="text-2xl shrink-0" />

                        {open && (
                            <span className="text-sm">
                                Cerrar sesión
                            </span>
                        )}

                    </button>

                </div>

            </aside>


            {/* ================================== */}
            {/* CONTENIDO PRINCIPAL */}
            {/* ================================== */}

            <main className="flex-1 min-w-0 min-h-screen p-5 overflow-x-auto bg-white">

                <Outlet />

            </main>

        </div>

    );

}

export default BarraNavegacion;
