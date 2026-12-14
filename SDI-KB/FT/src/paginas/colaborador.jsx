import React, { useEffect, useState } from "react";
import ModalAgregarColaborador from "../componentes/modales/ModalAgregarColaborador.jsx";
import axiosInstance from "../api/axiosInstance.js";
function Colaborador (){

const [modalAgregarColaboradorAbierto, setModalAgregarColaboradorAbierto]=useState(false);
const [todosColaboradores, setTodosColaboradores] = useState([]);
const [colaSeleccionado, setColaSeleccionado ] = useState(null);


const abrirModalEditar = (colaborador) =>{
    setColaSeleccionado(colaborador);
    setModalAgregarColaboradorAbierto(true);
}


const cargarColaborador = async () => {
    try {
        const respuesta = await axiosInstance.get(
            '/colaborador/verColaboradores'
        );

        setTodosColaboradores(respuesta.data);

    } catch (error) {
        console.error('Error al cargar colaboradores:', error);
    }
};

useEffect(() =>{
    cargarColaborador();
}, []);


    return(
        <div>
             <h2 className="text-center w-full text-3xl font-bold">COLABORADORES</h2>
            <div>
            <a onClick={() => setModalAgregarColaboradorAbierto(true)} className="bg-blue-600 flex justify-center items-center cursor-pointer rounded-xl p-1 text-white hover:invert-20 ">
                <img src="./img/agregar-usuario.svg" alt="" className="w-8 brightness-0 invert" />
                <span className="">Agregar nuevo colaborador</span>
            </a>
            </div>

            <div className="mt-2">
                <table className="w-full border-collapse border border-gray-400">
                    <thead>
                        <tr>
                            <th className="border-2 border-gray-300 pl-1">Nombre</th>
                            <th className="border-2 border-gray-300 pl-1">Apellido</th>
                            <th className="border-2 border-gray-300 pl-1">Cedula</th>
                            <th className="border-2 border-gray-300 pl-1">Area</th>
                            <th className="border-2 border-gray-300 pl-1">cargo</th>
                            <th className="border-2 border-gray-300 pl-1">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                    {todosColaboradores.map((todosColaborador) =>(
                    <tr key={todosColaborador.id}>
                            <td className="border-2 border-gray-300 pl-1">{todosColaborador.nombrecompleto}</td>
                            <td className="border-2 border-gray-300 pl-1">{todosColaborador.apellido}</td>
                            <td className="border-2 border-gray-300 pl-1">{todosColaborador.cedula}</td>
                            <td className="border-2 border-gray-300 pl-1">{todosColaborador.nombre_Area}</td>
                            <td className="border-2 border-gray-300 pl-1">{todosColaborador.cargo}</td>
                            <td>
                                <button className="cursor-pointer"
                                    onClick={()=>ventanaEditarColaborador(todosColaborador)}>
                                        <img src="./img/ojo.svg" alt="" className="w-5" />
                                </button>

                                <button className="cursor-pointer"
                                    onClick={()=>abrirModalEditar(todosColaborador)}>
                                        <img src="./img/editar.svg" alt="" className="w-5" />
                                </button>


                            </td>
                    </tr>
                    ))}

                    </tbody>
                </table>
                </div>
           




<ModalAgregarColaborador
        esAbierto={modalAgregarColaboradorAbierto}
        esCerrado={() => {
            setModalAgregarColaboradorAbierto(false)
            setColaSeleccionado(null);
        }}

        colaAEditar={colaSeleccionado}
        esAgregarUsuario={cargarColaborador}
/>            
        </div>




    )
}
export default Colaborador;