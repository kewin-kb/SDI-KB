import React, { useState } from "react";
import {NavLink,Outlet,useNavigate,useLocation} from "react-router-dom";
import {SlArrowLeft,SlArrowDown,SlChart} from "react-icons/sl";
import {IoHome,IoSettings} from "react-icons/io5";
import { MdOutlineInventory } from "react-icons/md";
import { FaRegCircleUser } from "react-icons/fa6";
import { PiSignOutBold } from "react-icons/pi";


function BarraNavegacion({cerrarSesion}){
    const [open, setOpen] = useState(true);
    const [inventarioAbierto, setInventarioAbierto] = useState(false);

    const menus = [
        {titulo: "Dashboard", enlace:"/",end:true,icono:<IoHome />},
        {titulo: "Inventario",enlace:"/inventario",icono:<MdOutlineInventory />,
            submenu:[
                {titulo:"Computadores", enlace:"/inventario/computadores"},
                {titulo:"Monitores", enlace:"/inventario/monitores"},
                {titulo:"Celulares", enlace:"/inventario/celulares"},
                {titulo:"Impresoras",enlace:"/inventario/impresoras"},
                {titulo:"Servidores",enlace:"/inventario/servidores"}
            ]},
        {titulo: "Colaboradores", enlace:"/colaborador",icono:<FaRegCircleUser />},
        {titulo: "Configuracion", enlace:"/configuracion", icono:<IoSettings />},
        {titulo: "Informes", enlace:"/informes", icono:<SlChart />}
    ];

    const cerrarSesionClick = () =>{
        cerrarSesion();
        navegacion("/login",{replace:true});
    };


return(
    <div className="flex min-h-screen bg-gray-100"> 

    <aside className={`bg-blue-700 text-white h-screen flex flex-col relative durration-300 ${open ? "w-50":"w-20"}`}> 
    <button onClick={()=> setOpen(!open)}
        className="absolute -right-2 top-10 z-10 bg-white text-blue-800 rounded-xl p-1 cursor-pointer shadow border-blue-600 border-2"
    >
        <SlArrowLeft 
        className={`text-lg duration-300 ${!open ? "rotate-180":""}`}
        />
    </button>
    <div className="flex pt-2">
        <img src="/img/LOGO1.png" className="brightness-0 invert w-20"/>
        <img src="/img/LOGO2.png" className={`brightness-0 invert w-20 duration-200 ${!open && "hidden"}`}/>
    </div>

    <nav className="flex-1 py-5 pl-2 pr-0 overflow-y-auto flex flex-col justify-center">
        <ul className="space-y-2">
            {menus.map((menu)=>(
                <li key={menu.titulo}>
                    <div className="flex items-center">
                        <NavLink
                        to={menu.enlace}
                        end={menu.end ?? false}
                        className={({isActive}) =>`
                        flex items-center gap-3 p-3 rounded-r-none rounded-l-3xl flex-1 min-w-0 duration-200
                        ${isActive
                            ?"bg-gray-100 text-blue-800 font-bold shadow pl-5"
                            :"text-white hover:bg-blue-400"
                        }
                        `}
                        >
                        <span className="text-2xl ">
                            {menu.icono}
                        </span>
                        {open && (
                            <span className="text-sm font-medium ">
                                {menu.titulo}
                            </span>
                        )}

                        </NavLink>

                        {menu.submenu && open &&(
                            <button
                            type="button"
                            onClick={() =>
                                setInventarioAbierto(!inventarioAbierto)
                            }
                            className="p-1 hover:bg-blue-400   bg-blue-500 py-3.5"
                            >
                                
                                <SlArrowDown
                                className={`duration-300 text-xl ${
                                inventarioAbierto
                                    ? "rotate-180" 
                                    : ""
                                    }`}
                                            />
                            </button>
                        )}
                    </div>

                    {menu.submenu && open && inventarioAbierto &&(
                        <ul>
                            {menu.submenu.map((sub) => (
                            <li key={sub.enlace}>
                            <NavLink
                            to={menu.enlace}
                            end={menu.end ?? false}
                            className={({isActive})=>`
                            flex items-center mt-1 p-1 rounded-l-2xl ${isActive
                                ?"bg-gray-100 text-blue-400 p-1  "
                                : "text-black hover:bg-blue-400 "
                            }
                            ${!open ? "justify-ceneter":""}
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
    <div className="p-3 border-t border-blue-500">
        <button
        onClick={cerrarSesionClick}
        className={`
            w-full flex items-center gap-3 p-3 rounded-lg bg-white text-blue-700 font-bold hover:bg-gray-200 duration-200 cursor-pointer
            `}
        >
            <PiSignOutBold className="text-2xl " />
            {open && (
                <span className="text-sm">Cerrar sesión</span>
            )}
        </button>
    </div>

    </aside>






        <main className="flex-1 px-2 min-w-0 min-h-screen bg-white ">
            <Outlet />
        </main>
    </div>
)
}
export default BarraNavegacion;