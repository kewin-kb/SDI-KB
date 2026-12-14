import React, { useEffect, useState } from "react";
import Modal from "../Modal";
import axiosInstance from "../../api/axiosInstance";

function ModalAsignarEquipo({
    esAbierto,
    esCerrado,
    alGuardarSuccess,
    equipoAAsignar
}) {

    const [colaboradores, setColaboradores] = useState([]);

    const [colaboradorSeleccionado, setColaboradorSeleccionado] =
        useState('');

    const [observacion, setObservacion] =
        useState('');

    const [mensajeError, setMensajeError] =
        useState('');

    const [mensajeExito, setMensajeExito] =
        useState('');

    const [cargando, setCargando] =
        useState(false);


    // =====================================================
    // CARGAR COLABORADORES
    // =====================================================

    
useEffect(() => {

    if (!esAbierto || !equipoAAsignar?.idActivo) return;

    const cargarDatos = async () => {

        try {
            setCargando(true);
            setMensajeError('');

            // Consultar colaboradores y asignación actual
            const [respuestaColaboradores, respuestaAsignacion] =
                await Promise.all([
                    axiosInstance.get('/asignaciones/colaboradores'),
                    axiosInstance.get(
                        `/asignaciones/actual/${equipoAAsignar.idActivo}`
                    )
                ]);

            setColaboradores(respuestaColaboradores.data);

            // Si el equipo ya tiene colaborador, seleccionarlo
            if (respuestaAsignacion.data.asignado) {

                setColaboradorSeleccionado(
                    String(respuestaAsignacion.data.colaborador.idColaborador)
                );

            } else {

                setColaboradorSeleccionado('');

            }

        } catch (error) {

            console.error('Error cargando datos:', error);

            setMensajeError(
                'No fue posible cargar la información del equipo.'
            );

        } finally {

            setCargando(false);

        }
    };

    cargarDatos();

}, [esAbierto, equipoAAsignar?.idActivo]);



    // =====================================================
    // LIMPIAR FORMULARIO
    // =====================================================

    const limpiarFormulario = () => {

        setColaboradorSeleccionado('');
        setObservacion('');
        setMensajeError('');
        setMensajeExito('');
        setCargando(false);

    };


    const manejarCierre = () => {
        limpiarFormulario();
        if (esCerrado) esCerrado();
    };


    

    const handleAsignar = async (e) => {
        e.preventDefault();
        setMensajeError('');
        setMensajeExito('');


        if (!colaboradorSeleccionado) {
            setMensajeError(
                'Debe seleccionar un colaborador'
            );
            return;
        }


        if (!equipoAAsignar) {
            setMensajeError(
                'No se ha seleccionado ningún equipo'
            );
            return;
        }


        try {
            setCargando(true);
            const usuarioGuardado =
                JSON.parse(
                    localStorage.getItem('usuario')
                );

            const datos = {
                activo_id:
                    equipoAAsignar.idActivo,
                colaborador_id:
                    parseInt(
                        colaboradorSeleccionado,
                        10
                    ),
                observacion,
                usuario_asigna_id:
                    usuarioGuardado?.id

            };
            console.log(
                'Datos a enviar:',
                datos
            );


            const respuesta = await axiosInstance.post(
                '/asignaciones/asignar',
                datos
            );


            console.log(
                'Respuesta:',
                respuesta.data
            );


            setMensajeExito(
                respuesta.data.mensaje ||
                'Equipo asignado correctamente'
            );


            if (alGuardarSuccess) {
                alGuardarSuccess();
            }


            setTimeout(() => {

                manejarCierre();

            }, 800);


        } catch (error) {

            console.error(
                'Error al asignar equipo:',
                error
            );


            setMensajeError(
                error.response?.data?.mensaje ||
                'Error al asignar equipo'
            );

        } finally {

            setCargando(false);

        }

    };



const handleLiberarEquipo = async () => {

    const confirmar = window.confirm(
        '¿Deseas liberar este equipo? Se registrará la fecha de devolución.'
    );

    if (!confirmar) return;

    try {

        setCargando(true);
        setMensajeError('');
        setMensajeExito('');

        const respuesta = await axiosInstance.put(
            `/asignaciones/liberar/${equipoAAsignar.idActivo}`
        );

        setMensajeExito(respuesta.data.mensaje);

        setColaboradorSeleccionado('');

        if (alGuardarSuccess) {
            alGuardarSuccess();
        }

        // Cerrar después de mostrar el mensaje
        setTimeout(() => {
            manejarCierre();
        }, 1200);

    } catch (error) {

        setMensajeError(
            error.response?.data?.mensaje ||
            'No fue posible liberar el equipo.'
        );

    } finally {

        setCargando(false);

    }
};




    return (

        <Modal
            esAbierto={esAbierto}
            esCerrado={manejarCierre}
            titulo="Asignar colaborador"
        >

            <form
                onSubmit={handleAsignar}
            >

                {/* EQUIPO */}

                {equipoAAsignar && (

                    <div className="mb-4">

                        <p>
                            <strong>Código:</strong>{' '}
                            {equipoAAsignar.codigoActivo}
                        </p>

                        <p>
                            <strong>Equipo:</strong>{' '}
                            {equipoAAsignar.nombreTipoEquipo}
                        </p>

                        <p>
                            <strong>Marca:</strong>{' '}
                            {equipoAAsignar.marca}
                        </p>

                        <p>
                            <strong>Serial:</strong>{' '}
                            {equipoAAsignar.serial}
                        </p>

                    </div>

                )}


                {/* COLABORADOR */}

                <label>
                    Colaborador:
                </label>

                <select
                    value={colaboradorSeleccionado}
                    onChange={(e) =>
                        setColaboradorSeleccionado(
                            e.target.value
                        )
                    }
                    className="w-full border rounded-lg p-2"
                >

                    <option value="">
                        Selecciona un colaborador
                    </option>

                    {colaboradores.map(
                        (colaborador) => (

                            <option
                                key={colaborador.id}
                                value={colaborador.id}
                            >{colaborador.area}-{colaborador.nombrecompleto} {colaborador.apellido}
                            </option>

                        )
                    )}

                </select>


                {/* OBSERVACIÓN */}

                <label className="block mt-4 mb-2">
                    Observación
                </label>

                <textarea
                    value={observacion}
                    onChange={(e) =>
                        setObservacion(
                            e.target.value
                        )
                    }
                    placeholder="Observación de la asignación..."
                    className="w-full border rounded-lg p-2"
                    rows={3}
                />


                {/* MENSAJE ERROR */}

                {mensajeError && (

                    <p className="text-red-600 mt-3">
                        {mensajeError}
                    </p>

                )}


                {/* MENSAJE ÉXITO */}

                {mensajeExito && (

                    <p className="text-green-600 mt-3">
                        {mensajeExito}
                    </p>

                )}


<button
    type="button"
    onClick={handleLiberarEquipo}
    disabled={cargando || !colaboradorSeleccionado}
    className="bg-red-600 text-white px-4 py-2 rounded-lg mt-3 w-full hover:bg-red-700 disabled:opacity-50"
>
    {cargando ? 'Procesando...' : 'Liberar equipo'}
</button>         

                

    <div className="mt-auto pt-4  flex gap-2">
      <button
        type="submit"
        className="bg-blue-600 flex-1 p-1 rounded-lg font-bold text-white hover:invert-25 cursor-pointer "
      >
       {cargando
                        ? 'Asignando...'
                        : 'Asignar'
                    }
      </button>
      <button
        type="button"
        onClick={esCerrado}
        className="rounded-lg bg-gray-300 p-1 hover:invert-20 cursor-pointer font-bold"
      >
        Cancelar
      </button>
    </div>   



            </form>

        </Modal>

    );

}

export default ModalAsignarEquipo;