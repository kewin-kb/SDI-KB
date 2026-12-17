import React from "react";
import axiosInstance from "../api/axiosInstance.js";
import { useState } from "react";
import { useEffect } from "react";
import ModalAgregarArea from "../componentes/modales/ModalAgregarArea.jsx";
import ModalAgregarRoles from "../componentes/modales/ModalAgregarRoles.jsx";
import ModalAgregarEquipo from "../componentes/modales/ModalAgregarEquipov2.jsx";



function informes (){
    const [todasAreas,setTodasAreas] = useState([]);
    const [modalAgregarArea,setModalAgregarArea] = useState(false);

    const [todosRoles,setTodosRoles] = useState([]);
    const [modalAgregarRol,setModalAgregarRol] = useState(false);
    
    const [modalAgregarEquipo,setModalAgregarEquipo]=useState(false);

    

    const cargarAreas = () =>{
        axiosInstance.get('/usuario/areas')
        .then((response) =>{
            setTodasAreas(response.data);
        })
        .catch((error) =>{
            console.error('Error al obtener areas', error)
        })
    };
    useEffect(() =>{
        cargarAreas();
    },[]);

    const cargarRoles = () =>{
        axiosInstance.get('/usuario/roles')
        .then((response)=>{
            setTodosRoles(response.data);
        })
        .catch((err) =>{
            console.error('Error al obtener roles',err)
        })
    };
    useEffect(()=>{
        cargarRoles();
    },[]);


    return(
        <div className="ml-10">

        <div className="  flex justify-between ">
            <div className=" border-2 p-2 m-2 rounded-2xl bg-gray-200">
                <h2 className="text-2xl font-bold text-center">AREAS</h2>
                <table>
                    <thead>
                    <tr>
                        <th>Nombre</th>
                    </tr>
                    </thead>
                    <tbody>
                        {todasAreas.map((todasAreas)=>(
                            <tr key={todasAreas.id}>
                                <td>•{todasAreas.nombre}</td>

                            </tr>
                    ))}
                    </tbody>
                </table>
                <button 
                onClick={()=> setModalAgregarArea(true)}
                className="bg-blue-500 p-2 rounded-2xl cursor-pointer hover:bg-blue-400 mt-2">Agregar area</button>
            </div>


            <div className=" border-2 p-2 m-2 rounded-2xl bg-gray-200">
                <h2 className="text-2xl font-bold text-center">ROLES</h2>
                <table>
                    <thead>
                    <tr>
                        <th>Nombre</th>
                    </tr>
                    </thead>
                    <tbody>
                        {todosRoles.map((todosRoles)=>(
                            <tr key={todosRoles.id}>
                                <td>•{todosRoles.nombre}</td>
                            </tr>
                    ))}
                    </tbody>
                </table>
                <button 
                onClick={()=> setModalAgregarRol(true)}
                className=" bg-blue-500 p-2 rounded-2xl cursor-pointer hover:bg-blue-400 mt-2">Agregar roles</button>
            </div>



            <div className="bg-amber-200 m-2">
                <h2>tipo de disco</h2>
                <button
                onClick={()=>setModalAgregarEquipo(true)}
                className="bg-blue-500 p-2 rounded-2xl cursor-pointer hover:bg-blue-400 mt-2">
                    AGREGAR EQUIPO
                </button>
            </div>
            <div className="bg-amber-200 m-2">
                <h2>sistema operativo</h2>
            </div>
        </div>


        <ModalAgregarArea
        esAbierto={modalAgregarArea}
        esCerrado={()=>setModalAgregarArea(false)}
        esAgregarArea={cargarAreas}
        />
        <ModalAgregarRoles
        esAbierto={modalAgregarRol}
        esCerrado={()=>setModalAgregarRol(false)}
        esAgregarRol={cargarRoles}
        />


        <ModalAgregarEquipo
        esAbierto={modalAgregarEquipo}
        esCerrado={()=>setModalAgregarEquipo(false)}
        esAgregarEquipo={cargarRoles}
        />
        </div>        
    )

}
export default informes;