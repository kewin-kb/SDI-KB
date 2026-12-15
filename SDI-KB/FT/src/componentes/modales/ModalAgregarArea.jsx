import Modal from "../Modal";
import axiosInstance from "../../api/axiosInstance";
import { useState } from "react";

function ModalAgregarArea({esAbierto,esCerrado,esAgregarArea}){
    const [mensajeError, setMensajeError] = useState('');
    const [mensajeExito, setMensajeExito] = useState('');
    
    const [nombre, setNombre]=useState('');


    const limpiarFormulario =()=>{
        setNombre('');
        setMensajeError('');
        setMensajeExito('')
    }


    const manejarCierre = () =>{
        limpiarFormulario();
        if(esCerrado) esCerrado();
    }

    const handleSubmit = async (e) => {
    e.preventDefault();
    setMensajeError('');
    setMensajeExito('');

    if (!nombre.trim()) {
        setMensajeError('El nombre del área es obligatorio');
        return;
    }
    
    const subir = {
        nombre: nombre.trim()
    };
    try {
        const respuesta = await axiosInstance.post(
            '/usuario/agregararea',subir
        );

        setMensajeExito(respuesta.data.mensaje || 'Área registrada correctamente'
        );
        if (esAgregarArea) {
        await esAgregarArea();
        }

        setTimeout(() => {
            limpiarFormulario();
            if (esCerrado) esCerrado();
        }, 1200);

    } catch (err) {
        console.error('Error al crear área:', err);

        setMensajeError(
            err.response?.data?.mensaje || 'Error al crear área'
        );
    }
};

return(
    <Modal 
    esAbierto={esAbierto}
    esCerrado={manejarCierre}
    titulo="Agregar nueva area"
    >

    <form
    onSubmit={handleSubmit}
    >
        <div className="space-y-3">
            <div className="flex items-center gap-3"> 
                <label>Nombre:</label>
                <input type="text" value={nombre} 
                onChange={(e)=>setNombre(e.target.value)}
                placeholder="Ingresa nombre..."
                />

            </div>

        </div>

    <div className="mt-auto pt-4  flex gap-2">
      <button
        type="submit"
        className="bg-blue-600 flex-1 p-1 rounded-lg font-bold text-white hover:invert-25 cursor-pointer "
      >
        Agregar area
      </button>
      <button
        type="button"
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

export default ModalAgregarArea;