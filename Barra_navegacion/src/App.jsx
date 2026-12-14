import React, { useState } from "react";
import { SlArrowLeft, SlArrowDown,SlBan  } from "react-icons/sl";
import { AiFillFacebook } from "react-icons/ai";
import { IoHome,IoSettings  } from "react-icons/io5";
import { MdOutlineInventory } from "react-icons/md";
import { FaRegCircleUser,FaUserGear } from "react-icons/fa6";
import { PiSignOutBold } from "react-icons/pi";

const App = ()=> {
 const [open,setOpen] = useState(true);
const [subMenuOpen,setSubMenuOpen] = useState(false);
 const Menus = [
  {titulo: "Dashaboard", icono: <IoHome />},
  {titulo: "Inventario", icono: <MdOutlineInventory />,
    submenu:true,
    submenuPaginas:[
      {titulo: "Computadores"},
      {titulo: "Monitores"},
      {titulo: "Celulares"},
      {titulo: "Impresoras"},
      {titulo: "Servidores"}
    ]},
    {titulo: "Colaboradores", icono: <FaRegCircleUser />},
    {titulo: "Usuarios", icono: <FaUserGear />},
    {titulo: "Configuración", icono:<IoSettings />},
    {titulo: "Cerrar sesión", spacing:true, icono:<PiSignOutBold /> }

]

return(
    <div className="flex">
    <div className={`bg-purple-800 h-screen p-5 pt-8 ${open ? "w-72" : "w-20"} duration-300 relative`}>
        <SlArrowLeft className={`bg-white text-purple-950 text-3xl p-1 rounded-full absolute -right-3 top-9 border border-purple-600 cursor-pointer ${!open && "rotate-180"}`} onClick={()=> setOpen (!open)}/>
          <div className="inline-flex">
            <AiFillFacebook className="bg-amber-500 text-4xl rounded cursor-pointer block float-left mr-2"/>
            <h1 className={`text-white origin-left font-medium text-2xl  duration-300 ${!open && "scale-0"}`}>Tailwind</h1>
    </div>
    <ul className="pt-2">
      {Menus.map((menu,index) =>(
        <>
        <li key={index} className={`text-gay-300 text-sm flex items-center gap-x-4 cursor-pointer p-2 hover:bg-lime-500 rounded-md ${menu.spacing ? "mt-20" : "mt-2"} mt-2`}>

          <span className="text-2xl block float-left">
            {menu.icono ? menu.icono: <SlBan /> }
          </span>
          <span className={`text-base font-medium flex-1 ${!open &&"hidden"}`}
          
          >{menu.titulo}</span>
          {menu.submenu && open &&(
            <SlArrowDown className={`${subMenuOpen && "rotate-180"}`}  onClick={()=> setSubMenuOpen(!subMenuOpen)}/>

          )}
        </li>
          {menu.submenu && subMenuOpen && open &&(
            <ul>
              {menu.submenuPaginas.map((submenuPaginas,index)=>(
                <li key={index} className="text-gay-300 text-sm flex items-center gap-x-4 cursor-pointer p-2 hover:bg-lime-500 rounded-md px-5">
                  {submenuPaginas.titulo}

                </li>
              ))}
            </ul>
          )}
        </>
      ))}
      

    </ul>

      </div>
      <div className="p-7">
        <h1>hola</h1>

      </div>
    </div>
  )
}

export default App;