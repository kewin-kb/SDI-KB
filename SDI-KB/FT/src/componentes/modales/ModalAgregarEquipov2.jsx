import { useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import ModalCentral from "../ModalCentral"

function ModalAgregarEquipo ({esAbierto,esCerrado,esAgregarEquipo}){
    const  [ser,sets]=useState('');
    const [mensajeError,setMensajeError] = useState('');
     const [mensajeExito,setMensajeExito] = useState('');

    const limpiarFormulario =()=>{
        sets('');
        setMensajeError('');
        setMensajeExito('')
    }


    const manejarCierre = () =>{
        limpiarFormulario();
        if(esCerrado) esCerrado();
    }

return(
    <ModalCentral
    esAbierto={esAbierto}
    esCerrado={manejarCierre}
    titulo="Agregar equipo"
    >
        <div className="bg-green-300">
        <span>Informacion del equipo</span>
        </div>


    </ModalCentral>
    )
}  

export default ModalAgregarEquipo;