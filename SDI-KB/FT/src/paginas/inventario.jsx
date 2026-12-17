import React, { useEffect, useState } from 'react';
import ModalAgregarEquipo from '../componentes/modales/ModalAgregarEquipo';
import ModalVerEquipo from '../componentes/modales/ModalVerEquipo';
import ModalAsignarEquipo from '../componentes/modales/ModalAsignarEquipo';
import ModalAgregarMonitor from '../componentes/modales/ModalAgregarMonitor';
import ModalAgregarPeriferico from '../componentes/modales/ModalAgregarPerife';
import axiosInstance from '../api/axiosInstance';



function Inventario (){
    const [modalFormularioAbierto, setModalFormularioAbierto] = useState(false);
    const [todosEquipos, setTodosEquipos]=useState([]);

    const [modalVerEquipo, setModalVerEquipo] = useState(false);
    const [equipoSeleccionado, setEquipoSeleccionado] = useState(null);

    const [modalAsignarEquipo, setAsignarEquipo]= useState(false);
    const [equipoParaAsignar, setEquipoParaAsignar]=useState(null);


    const [modalAgregarMonitor,setModalAgregarMonitor] =useState(false);
    const [modalAgregarPeriferico,setModalAgregarPeriferico] =useState(false);

    const cargarInventario = () => {
    axiosInstance.get('/equipo/todosequipos')
      .then((response) => {
        setTodosEquipos(response.data);
      })
      .catch((error) => {
        console.error('Error al obtener inventario', error);
      });
  };

  useEffect(() => {
    cargarInventario();
  }, []);


//abrir modal para gregar nuevo equipo
const abrirModalAgregar = () => {
    setEquipoSeleccionado(null);
    setModalFormularioAbierto(true);
};




//abrir modal para editar equipo registrado
const abrirModalEditar = (equipo) =>{
    setEquipoSeleccionado(equipo);
    setModalFormularioAbierto(true);
};

//ACTIVAR MODAL PARA VER EQUIPO
    const ventanaEditarEquipo = (todosEquipos) =>{
        setEquipoSeleccionado(todosEquipos);
        setModalVerEquipo(true);
    };

//PARA ASIGNAR EQUIPO
    const ventanaAsignarEquipo = (equipo) => {
    setEquipoParaAsignar(equipo);
    setAsignarEquipo(true);
};

return(
    <div className=''>
    <h2 className="text-center w-full text-3xl font-bold">INVENTARIOS</h2>

    <div className=''>
        <div className='grid grid-cols-3 space-x-1'>
        <a  onClick={abrirModalAgregar}
        className="bg-blue-600  flex justify-center items-center cursor-pointer rounded-xl p-1 text-white hover:invert-20 ">
                <img src="./img/agregar.svg" alt="" className="w-8 brightness-0 invert" />
                <span className="">Agregar equipo</span>
        </a>

        <a onClick={()=>setModalAgregarMonitor(true)} 
        className="bg-blue-600  flex justify-center items-center cursor-pointer rounded-xl p-1 text-white hover:invert-20 ">
                <img src="./img/agregar.svg" alt="" className="w-8 brightness-0 invert" />
                <span className="">Agregar Monitor</span>
        </a>

        <a onClick={()=>setModalAgregarPeriferico(true)} className="bg-blue-600  flex justify-center items-center cursor-pointer rounded-xl p-1 text-white hover:invert-20 ">
                <img src="./img/descargar.svg" alt="" className="w-8 brightness-0 invert" />
                <span className="">Periferico</span>
        </a>
        </div>
    </div>

<div className="mt-2 w-full overflow-x-auto rounded-lg border border-gray-300">

    <table className="min-w-max w-full border-collapse">

        <thead>
            <tr>
                <th className="border p-2 whitespace-nowrap">Tipo</th>
                <th className="border p-2 whitespace-nowrap">Marca</th>
                <th className="border p-2 whitespace-nowrap">Modelo</th>
                <th className="border p-2 whitespace-nowrap">Serial</th>
                <th className="border p-2 whitespace-nowrap">Hostname</th>
                <th className="border p-2 whitespace-nowrap">Estado</th>
                <th className="border p-2 whitespace-nowrap">Asignado a</th>
                <th className="
    border
    p-2
    whitespace-nowrap
    sticky
    right-0
    z-0
    bg-blue-100
">
    Acciones
</th>
            </tr>
        </thead>

        <tbody>
            {todosEquipos.map((equipo) => (
                <tr key={equipo.idEquipo}>

                    <td className="border p-2 whitespace-nowrap">
                        {equipo.nombreTipoEquipo}
                    </td>

                    <td className="border p-2 whitespace-nowrap">
                        {equipo.marca}
                    </td>

                    <td className="border p-2 whitespace-nowrap">
                        {equipo.modelo}
                    </td>

                    <td className="border p-2 whitespace-nowrap">
                        {equipo.serial}
                    </td>

                    <td className="border p-2 whitespace-nowrap">
                        {equipo.hostname}
                    </td>

                    <td className="border p-2 whitespace-nowrap">
                        {equipo.tipoEstadoAsignado}
                    </td>

                    <td className="border p-2 whitespace-nowrap">
                        {equipo.nombrecompleto
                            ? `${equipo.nombrecompleto} ${equipo.apellido || ''}`
                            : 'Sin asignar'}
                    </td>

                    <td className="
    border
    p-2
    whitespace-nowrap
    sticky
    right-0
    z-0
    bg-white
">

    <div className="flex items-center gap-1">

        <button
            onClick={() => ventanaEditarEquipo(equipo)}
            className="border rounded-lg p-1 hover:bg-gray-200"
            title="Ver equipo"
        >
            <img src="/img/ojo.svg" className="w-5" alt="" />
        </button>

        <button
            onClick={() => abrirModalEditar(equipo)}
            className="border rounded-lg p-1 hover:bg-gray-200"
            title="Editar equipo"
        >
            <img src="/img/editar.svg" className="w-5" alt="" />
        </button>

        <button
            onClick={() => ventanaAsignarEquipo(equipo)}
            className="border rounded-lg p-1 hover:bg-gray-200"
            title="Asignar equipo"
        >
            <img src="/img/opciones.svg" className="w-5" alt="" />
        </button>

    </div>

</td>

                </tr>
            ))}
        </tbody>

    </table>

</div>






    <ModalAgregarEquipo
    esAbierto={modalFormularioAbierto}
    esCerrado={() => {
        setModalFormularioAbierto(false);
        setEquipoSeleccionado(null);
    }}
    equipoAEditar={equipoSeleccionado}
    alGuardarSuccess={cargarInventario}
/>

      <ModalVerEquipo
      esAbierto={modalVerEquipo}
      esCerrado={()=>{
        setModalVerEquipo(false);
        setEquipoSeleccionado(null);
      }}
      equipoVer ={equipoSeleccionado}
      esEquipoVer={todosEquipos}
      /> 

      <ModalAsignarEquipo
      esAbierto={modalAsignarEquipo}
      esCerrado={()=>{
        setAsignarEquipo(false);
        setEquipoParaAsignar(null);
      }}
      equipoAAsignar={equipoParaAsignar}
      alGuardarSuccess={cargarInventario}
      />

      <ModalAgregarMonitor
      esAbierto={modalAgregarMonitor}
      esCerrado={()=>setModalAgregarMonitor(false)}
      esAgregarMon={cargarInventario}
      />
    <ModalAgregarPeriferico
        esAbierto={modalAgregarPeriferico}
        esCerrado={()=>setModalAgregarPeriferico(false)}
        esAgregarPer={cargarInventario}
    />

    </div>
    
    )
}
export default Inventario;