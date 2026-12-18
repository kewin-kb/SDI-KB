import React, { useState } from "react";
import ModalCentrado from "../ModalCentral";
import { useEffect } from "react";
import axiosInstance from "../../api/axiosInstance";
import Select from "react-select";

function ModalVerEquipo({ esAbierto, esCerrado, equipoVer }) {
  const [pestanaActiva, setPestanaActiva] = useState('general');
  const [historial, setHistorial] = useState([]);
  const [detalleEquipo, setDetalleEquipo] = useState(null);
  const [cargandoMonitores, setCargandoMonitores] = useState(false);
  const [monitores, setMonitores] = useState([]);
  const [monitorSeleccionado, setMonitorSeleccionado] = useState(null);
  const [asignarMon,setAsignarMoni]=useState(null);



  useEffect (() =>{
    if(!esAbierto || !asignarMon){
        return;
    }
    const cargarMonitores = async() =>{
        try{
            setCargandoMonitores(true);
            const respuesta = await axiosInstance.get(
                "/asignaciones/monitor",
                {
                    params:{
                        tipo:"Monitor"
                    }
                }
            );
            setMonitores(respuesta.data);
        }catch(error){
            console.error("Error al cargar monitores:", error);
            setMonitores([]);
        }finally{
            setCargandoMonitores(false);
        }
    }; cargarMonitores();
},[esAbierto,asignarMon]);
    

useEffect(() => {
    if(!esAbierto || !equipoVer?.idActivo){
      return;
    }
    const cargarHistorial = async() =>{
      try{
        setCargando(true);
        const respuesta = await axiosInstance.get(
          `/equipo/historial/${equipoVer.idActivo}`
        );
        setHistorial(respuesta.data);
      }catch(error){
        console.error('Error al cargar historial', error);
        setHistorial([]);
      }finally{
        setCargando(false);
      }
    };
    cargarHistorial();
  },[esAbierto, equipoVer]);


useEffect(() => {

    if (!esAbierto || !equipoVer?.idEquipo) {
        return;
    }

    const cargarDetalleEquipo = async () => {

        try {
            setCargandoDetalle(true);
            const respuesta = await axiosInstance.get(
                `/equipo/detalle/${equipoVer.idEquipo}`
            );
            setDetalleEquipo(respuesta.data);

        } catch (error) {
            console.error('Error al consultar detalle:', error);
            setDetalleEquipo(null);
        } finally {
            setCargandoDetalle(false);
        }
    };

    cargarDetalleEquipo();
}, [esAbierto, equipoVer?.idEquipo]);






  if (!equipoVer) return null;
  const equipo = detalleEquipo || equipoVer;

  return (

    <ModalCentrado esAbierto={esAbierto} esCerrado={esCerrado} titulo={"Detalles del equipo"}>

    <div className="">
      <div className=" flex justify-center text-3xl">
        <h4 className="font-bold text-2xl">Equipo:</h4>
        <span className="bg-blue-600 rounded-2xl px-1 text-white text-2xl font-bold">{equipoVer.serial}</span>

      </div>

      <div className="justify-between flex border-blue-600 text-center border-b-2 font-bold mt-2">
        <button
        onClick={()=>setPestanaActiva('general')}
        className={`mx-1 w-full rounded-t-lg cursor-pointer
        ${pestanaActiva === 'general'
        ? 'bg-blue-600 text-white shadow-sm'
        : 'text-black hover:bg-gray-200'
        }`}>Información</button>

        <button
        onClick={()=>setPestanaActiva('asignacion')}
        className={`mx-1 w-full rounded-t-lg cursor-pointer
        ${pestanaActiva === 'asignacion'
        ? 'bg-blue-600 text-white shadow-sm'
        : 'text-black hover:bg-gray-200'
        }`}>Asignación</button>


        <button
        onClick={()=>setPestanaActiva('mantenimiento')}
        className={`mx-1 w-full rounded-t-lg cursor-pointer
        ${pestanaActiva === 'mantenimiento'
        ? 'bg-blue-600 text-white shadow-sm'
        : 'text-black hover:bg-gray-200'
        }`}>Mantenimiento</button>


        <button
        onClick={()=>setPestanaActiva('historial')}
        className={`mx-1 w-full rounded-t-lg cursor-pointer
        ${pestanaActiva === 'historial'
        ? 'bg-blue-600 text-white shadow-sm'
        : 'text-black hover:bg-gray-200'
        }`}>Historial</button>
        
      </div>

        {pestanaActiva === 'general' && (
          <div>
          <div className=" rounded-l mt-2 p-1">
            
            <span className="font-bold text-2xl bg-blue-200 border-b-2 rounded-t-2xl p-1 border-blue-600  border-l-3 ">Información del equipo:</span>

            <div className="grid grid-cols-3 text-xl bg-blue-100/70 p-1 rounded-b-2xl mt-1 border-blue-600  border-l-3">
            
            <div>
                <span className="font-bold">Tipo: </span>
                <span>{equipoVer.nombreTipoEquipo|| 'N/A'}</span>
            </div>
            
            <div>
                <span className="font-bold">Marca: </span>
                <span>{equipo.marca || 'N/A'}</span>
            </div>
            
            <div>
                <span className="font-bold">Modelo: </span>
                <span>{equipo.modelo || 'N/A'}</span>
            </div>

            <div>
                <span className="font-bold">Serial: </span>
                <span>{equipo.serial || 'N/A'}</span>
            </div>
            
            <div>
                <span className="font-bold">Hostname: </span>
                <span>{equipo.hostname || 'N/A'}</span>
            </div>
            <div>
                <span className="font-bold">Procesador: </span>
                <span>{equipo.procesador || 'N/A'}</span>
            </div>
            <div>
                <span className="font-bold">Ram: </span>
                <span>{equipo.ram || 'N/A'} GB</span>
            </div>
            <div>
                <span className="font-bold">Tipo Disco: </span>
                <span>{equipo.nombreTipoDisco || 'N/A'}</span>
            </div>
            <div>
                <span className="font-bold">Disco: </span>
                <span>{equipo.disco || 'N/A'} GB</span>
            </div>
            <div>
                <span className="font-bold">S.O: </span>
                <span>{equipo.tipoSitemaOperativo || 'N/A'}</span>
            </div>
            <div>
                <span className="font-bold">Fecha compra: </span>
                <span>{equipo.fechacompra || 'N/A'}</span>
            </div>
            <div>
                <span className="font-bold">Garantia: </span>
                <span>{equipo.garantia || 'N/A'} meses</span>
            </div>





            </div>

          </div>

          <div className=" rounded-l mt-2 p-1">
            
            <span className="font-bold text-2xl bg-green-200 border-b-2 rounded-t-2xl p-1 border-green-600  border-l-3 ">Información del monitor:</span>

            <div className="grid grid-cols-3 text-xl bg-green-100 p-1 rounded-b-2xl mt-1 border-green-600  border-l-3">
            
            <div>
                <span className="font-bold">Tipo: </span>
                <span>{equipoVer.nombreTipoEquipo|| 'N/A'}</span>
            </div>
            
            <div>
                <span className="font-bold">Marca: </span>
                <span>{equipo.marca || 'N/A'}</span>
            </div>
            
            <div>
                <span className="font-bold">Modelo: </span>
                <span>{equipo.modelo || 'N/A'}</span>
            </div>

            <div>
                <span className="font-bold">Serial: </span>
                <span>{equipo.serial || 'N/A'}</span>
            </div>
            
            <div>
                <span className="font-bold">Hostname: </span>
                <span>{equipo.hostname || 'N/A'}</span>
            </div>
            <div>
                <span className="font-bold">Procesador: </span>
                <span>{equipo.procesador || 'N/A'}</span>
            </div>
            <div>
                <span className="font-bold">Ram: </span>
                <span>{equipo.ram || 'N/A'} GB</span>
            </div>
            <div>
                <span className="font-bold">Tipo Disco: </span>
                <span>{equipo.nombreTipoDisco || 'N/A'}</span>
            </div>
            <div>
                <span className="font-bold">Disco: </span>
                <span>{equipo.disco || 'N/A'} GB</span>
            </div>
            <div>
                <span className="font-bold">S.O: </span>
                <span>{equipo.tipoSitemaOperativo || 'N/A'}</span>
            </div>
            <div>
                <span className="font-bold">Fecha compra: </span>
                <span>{equipo.fechacompra || 'N/A'}</span>
            </div>
            <div>
                <span className="font-bold">Garantia: </span>
                <span>{equipo.garantia || 'N/A'} meses</span>
            </div>

            </div>

          </div>

          <div className=" rounded-l mt-2 p-1">
            
            <span className="font-bold text-2xl bg-red-200 border-b-2 rounded-t-2xl p-1 border-red-600  border-l-3 ">Información de perifericos:</span>

            <div className="grid grid-cols-3 text-xl bg-red-100 p-1 rounded-b-2xl mt-1 border-red-600  border-l-3">
            
            <div>
                <span className="font-bold">Tipo: </span>
                <span>{equipoVer.nombreTipoEquipo|| 'N/A'}</span>
            </div>
            
            <div>
                <span className="font-bold">Marca: </span>
                <span>{equipo.marca || 'N/A'}</span>
            </div>
            
            <div>
                <span className="font-bold">Modelo: </span>
                <span>{equipo.modelo || 'N/A'}</span>
            </div>

            <div>
                <span className="font-bold">Serial: </span>
                <span>{equipo.serial || 'N/A'}</span>
            </div>
            
            <div>
                <span className="font-bold">Hostname: </span>
                <span>{equipo.hostname || 'N/A'}</span>
            </div>
            <div>
                <span className="font-bold">Procesador: </span>
                <span>{equipo.procesador || 'N/A'}</span>
            </div>
            <div>
                <span className="font-bold">Ram: </span>
                <span>{equipo.ram || 'N/A'} GB</span>
            </div>
            <div>
                <span className="font-bold">Tipo Disco: </span>
                <span>{equipo.nombreTipoDisco || 'N/A'}</span>
            </div>
            <div>
                <span className="font-bold">Disco: </span>
                <span>{equipo.disco || 'N/A'} GB</span>
            </div>
            <div>
                <span className="font-bold">S.O: </span>
                <span>{equipo.tipoSitemaOperativo || 'N/A'}</span>
            </div>
            <div>
                <span className="font-bold">Fecha compra: </span>
                <span>{equipo.fechacompra || 'N/A'}</span>
            </div>
            <div>
                <span className="font-bold">Garantia: </span>
                <span>{equipo.garantia || 'N/A'} meses</span>
            </div>

            </div>
          </div>

            </div>     


          
            
          )}

         {pestanaActiva === 'asignacion' && (
            <div className="m-2">
                <button 
                type="button"
                onClick={()=>setAsignarMoni(true)}
                className="bg-green-500 m-2">Asignar monitor</button>

                <button  className="bg-green-500 m-2">Asignar periferico</button>

              {asignarMon == true &&(
                <div className="bg-amber-200 p-4 rounded-lg">

    <label className="block font-bold mb-2">
        Buscar monitor por serial:
    </label>

    <Select
        options={monitores.map((m) => ({
            value: m.id,
            label: `${m.serial} - ${m.marca} - ${m.modelo} - ${m.tamano}"`,
            serial: m.serial
        }))}

        value={monitorSeleccionado}

        onChange={setMonitorSeleccionado}

        placeholder="Escriba el serial del monitor..."

        isSearchable
        isClearable

        noOptionsMessage={() => "No se encontraron monitores"}

        loadingMessage={() => "Cargando monitores..."}

        isLoading={cargandoMonitores}
    />

    {monitorSeleccionado && (
        <div className="mt-3 p-3 bg-white rounded-lg">
            <p>
                <strong>Serial:</strong>{" "}
                {monitorSeleccionado.serial}
            </p>

            <p>
                <strong>ID:</strong>{" "}
                {monitorSeleccionado.value}
            </p>
        </div>
    )}

    <button
        type="button"
        onClick={() => {
            setAsignarMoni(false);
            setMonitorSeleccionado(null);
        }}
        className="bg-red-500 text-white px-3 py-2 rounded-lg mt-3"
    >
        Cerrar
    </button>

</div>
              )
              
              }
            </div>
         )}

         {pestanaActiva === 'historial' && (
            <div>

              <div className="text-center text-2xl font-bold pt-2">Historial de modificaciones </div>
              <div>
                <table className="w-full">
                  <thead>
                  <tr>
                    <th className="border-2 border-gray-300">Modificación</th>
                    <th className="border-2 border-gray-300">Tipo campo</th>
                    <th className="border-2 border-gray-300">Anterior</th>
                    <th className="border-2 border-gray-300">Nuevo</th>
                    <th className="border-2 border-gray-300">Obervacion</th>
                    <th className="border-2 border-gray-300">Fecha</th>
                    <th className="border-2 border-gray-300">Quien edito</th>
                    
                  </tr>
                  </thead>
                  <tbody className="text-center">
                    {historial.map((historialVer) =>(
                      <tr key={historialVer.id}>
                    
                    
                    <td className="border-2 border-gray-300">{historialVer.accion}</td>
                    <td className="border-2 border-gray-300">{historialVer.campo_modificado || '-'}</td>
                    <td className="border-2 border-gray-300">{historialVer.valor_anterior || '-' }</td>
                    <td className="border-2 border-gray-300">{historialVer.valor_nuevo || '-'}</td>
                    <td className="border-2 border-gray-300">{historialVer.observacion|| '-'}</td>
                    <td className="border-2 border-gray-300">{historialVer.fecha|| '-'}</td>
                    <td className="border-2 border-gray-300">{historialVer.usuario|| '-'}</td>
                    
                    </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
         )}



      <div className="mt-6 flex justify-end">
        <button
          onClick={esCerrado}
          className="bg-slate-700 text-white px-4 py-2 rounded-xl hover:bg-slate-800 transition-colors"
        >
          Cerrar
        </button>
      </div>
      </div>
    </ModalCentrado>
  );
}

export default ModalVerEquipo;