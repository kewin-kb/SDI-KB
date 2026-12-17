import { useEffect, useState } from "react";
import Modal from "../Modal";
import axiosInstance from "../../api/axiosInstance";

function ModalAgregarPeriferico({esAbierto,esCerrado,esAgregarPer}){
    const [mensajeError, setMensajeError] = useState('');
    const [mensajeExito, setMensajeExito] = useState('');

    const [tiposPerife,setTiposPerife] = useState([]);
    const [seleTipo,setSeleTipo]=useState('');

    const [marca, setMarca]= useState('');
    const [modelo, setModelo]= useState('');
    const [serial, setSerial]= useState('');
    const [condicion, setCondicion]= useState(null);
    const [fechaCompra, setFechaCompra]= useState('');
    const [garantia, setGarantia]= useState('');
    const usuario_id = JSON.parse(localStorage.getItem('usuario'));


const manejarCierre = () =>{
        limpiarFormulario();
        if(esCerrado) esCerrado();
    }

const limpiarFormulario = () =>{
        setMensajeError('');
        setMensajeExito('');
        setMarca('');
        setModelo('');
        setSerial('');
        setCondicion(null);
        setFechaCompra('');
        setGarantia('');
        setTiposPerife([]);
        setSeleTipo('');
        
    }

useEffect(()=>{
    if(!esAbierto) return;

const cargarInfoPerif = async() =>{
    try{
        const respuesta = await 
            axiosInstance.get('/perifericos/tipoperiferi');
        setTiposPerife(respuesta.data);

    }catch(err){
        console.log('Error al cargar tipos de perifericos',err);
        setMensajeError(
                err.response?.data?.mensaje ||
                'Error al cargar tipos de periféricos'
            );
    };
};
cargarInfoPerif();
},[esAbierto]);


const enviarPeri = async(per)=>{
    per.preventDefault();
    setMensajeError('');
    setMensajeExito('');
    if(
        !marca.trim() ||
        !modelo.trim() ||
        !serial.trim() ||
        !seleTipo ||
        condicion === null
    ){
        setMensajeError('Error, todos los campos son obligatorios');
        return;
    }
    if(
        condicion === true &&
        (!fechaCompra || !garantia || Number(garantia) <=0)){
            setMensajeError('Ingresa la fecha de compra y garantia');
            return;
        }
    const subir = {
        marca:marca.trim(),
        modelo:modelo.trim(),
        serial:serial.trim(),
        condicion:condicion,
        fechaCompra:condicion ? fechaCompra : null,
        garantia: condicion ? Number(garantia):null,
        usuario_id: usuario_id?.id,
        tipo_periferico: Number(seleTipo)
    };
    try{
        const respuesta = await axiosInstance.post(
            '/perifericos/registrarperi',subir
        );
        setMensajeExito(respuesta.data.mensaje || 'Periferico agregado correctamente');
        if(esAgregarPer){
            await esAgregarPer();
        }
        setTimeout(()=>{
            limpiarFormulario();
            if(esCerrado) esCerrado();
        },1200);
    }catch(err){
        console.error('Error al crear periferico',err);
        setMensajeError(
            err.response?.data?.mensaje || 'Error al crear periferico'
        );
    }
};

    return(
       <Modal
       esAbierto={esAbierto}
       esCerrado={manejarCierre}
       titulo="Agregar periferico"
       >
        <form
        onSubmit={enviarPeri}
        className="flex flex-col h-full p-1"
        >
            <div className="space-y-3">
                <div className="flex items-center gap-3">
                    <label>Tipo de periferico:</label>
                    <select
                    value={seleTipo}
                    onChange={(e)=>{setSeleTipo(e.target.value);
                        console.log('Tipo seleccionado:', e.target.value);}}
                    className="flex-1 p-0.5 rounded-xl pl-1 border-blue-600 border"
                    >
                        <option value="">Seleccione un tipo</option>
                        {tiposPerife.map((t)=> (
                            <option key={t.id} value={t.id}>{t.nombre}</option>
                        ))}
                    </select>
                </div>

                <div className="flex items-center gap-4">
                <label>Marca:</label>
                <input type="text"
                value={marca}
                onChange={(e)=>setMarca(e.target.value)}
                className="flex-1 bg-gray-100 p-0.5 rounded-xl pl-1 border border-blue-600"
                 />
            </div>


            <div className="flex items-center gap-4">
                <label>Modelo:</label>
                <input type="text"
                value={modelo}
                onChange={(e)=>setModelo(e.target.value)}
                className="flex-1 bg-gray-100 p-0.5 rounded-xl pl-1 border border-blue-600"
                 />
            </div>

            <div className="flex items-center gap-4">
                <label>Serial:</label>
                <input type="text"
                value={serial}
                onChange={(e)=>setSerial(e.target.value)}
                className="flex-1 bg-gray-100 p-0.5 rounded-xl pl-1 border border-blue-600"
                 />
            </div>

            <div className="items-center flex flex-wrap gap-2">
                <label className="w-3xs">Periferico nuevo?</label>
                <div className=" items-center justify-center w-full grid grid-cols-2 mb-4"> 
                    <button
                        type="button"
                        onClick={()=>setCondicion(true)}
                        className={`py-1 mx-1 rounded-xl border-2 font-semibold border-l-2 
                            transition-all duration-200 flex items-center justify-center cursor-pointer
                        ${
                            condicion === true
                            ? 'bg-green-100 border-green-600 text-green-700 shadow-sm'
                            : 'bg-white border-gray-300 text-gray-500 hover:border-green-500 hover:text-green-600'
                        }`}>
                            <span>✓</span> Si
                    </button>


                    <button
                            type="button"
                            onClick={() => {
                            setCondicion(false);
                            setFechaCompra('');
                            setGarantia('');
                            }}
                            className={`py-1 mx-1 rounded-xl border-2 font-semibold 
                            transition-all duration-200 flex items-center justify-center cursor-pointer
                            ${
                                condicion === false
                                ? 'bg-red-100 border-red-600 text-red-700 shadow-sm'
                                : 'bg-white border-gray-300 text-gray-500 hover:border-red-500 hover:text-red-600'
                            }`}>
                            <span>✕</span>No
                    </button>
                </div>

                {condicion === true && (
                    <div className="w-full border-t-4 pt-2 ">
                        <div className="flex items-center">
                            <label> Fecha de compra:</label>
                            <input type="date"
                            className="p-1 rounded-xl border border-blue-600 bg-gray-200 flex-1 "
                            value={fechaCompra}
                            onChange={(e)=> setFechaCompra(e.target.value)}
                            />
                        </div>
                        <div className="pt-2 flex items-center">
                            <label> Garantia: </label>
                            <input type="number"
                            className="p-1 rounded-xl border border-blue-600 bg-gray-200 flex-1"
                            value={garantia}
                            onChange={(e)=> setGarantia(e.target.value)}
                            />
                        </div>

                    </div>
                    
                )

                }
                
            </div>
        </div>
        <div className="mt-auto pt-4 gap-2   flex" >
            <button
                type="submit"
                className="bg-blue-600 flex-1 p-1 rounded-lg font-bold text-white hover:invert-25 cursor-pointer "
                >
                Guardar monitor
            </button>

            <button
                onClick={manejarCierre}
                className="rounded-lg bg-gray-300 p-1 hover:invert-20 cursor-pointer font-bold"
                >
                Cancelar
            </button>
        </div> 
        </form>
    {mensajeError && (
        <div className="bg-red-100 text-red-600 p-2 rounded-lg text-sm text-center mt-2">
        {mensajeError}
        </div>
    )}
   {mensajeExito && (
        <div className="bg-green-100 text-green-600 p-2 rounded-lg text-sm mt-2">
        {mensajeExito}
        </div>
    )}

     
        </Modal>
    )
}

export default ModalAgregarPeriferico;

