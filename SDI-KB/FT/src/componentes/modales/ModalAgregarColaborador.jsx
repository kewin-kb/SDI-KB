
import React, { useEffect, useState } from "react";
import Modal from "../Modal";
import axiosInstance from "../../api/axiosInstance";

function ModalAgregarColaborador({esAbierto,esCerrado,esAgregarUsuario,colaAEditar = null}) {

    const esModoEdicion = Boolean(colaAEditar);

    const [nombre, setNombre] = useState('');
    const [apellido, setApellido] = useState('');
    const [cedula, setCedula] = useState('');
    const [areaPrim, setAreaPrim] = useState('');
    const [areas, setAreas] = useState([]);
    const [cargo, setCargo] = useState('');

    
    const [mensajeError, setMensajeError] = useState('');
    const [mensajeExito, setMensajeExito] = useState('');
    const [cargando, setCargando] = useState(false);
    const [cargandoAreas, setCargandoAreas] = useState(false);

    const usuarioGuardado = JSON.parse(
        localStorage.getItem('usuario') || 'null'
    );

    const limpiarFormulario = () => {

        setNombre('');
        setApellido('');
        setCedula('');
        setAreaPrim('');
        setCargo('');

        setMensajeError('');
        setMensajeExito('');

    };



    useEffect(() => {

        if (!esAbierto) return;
        

        const cargarDatos = async () => {

            try {

                setCargandoAreas(true);
                setMensajeError('');
                setMensajeExito('');

                // Consultar áreas
                const respuesta = await axiosInstance.get(
                    '/colaborador/areas'
                );

                const listaAreas = Array.isArray(respuesta.data)
                    ? respuesta.data
                    : [];

                setAreas(listaAreas);

                // MODO EDICIÓN
                if (esModoEdicion && colaAEditar) {

                    setNombre(colaAEditar.nombrecompleto || '');
                    setApellido(colaAEditar.apellido || '');
                    setCedula(colaAEditar.cedula || '');
                    setCargo(colaAEditar.cargo || '');

                    // El backend debe enviar el ID del área
                    const idArea =
                        colaAEditar.idArea ?? colaAEditar.area ?? '';

                    setAreaPrim(String(idArea));

                } else {

                    // MODO AGREGAR: formulario vacío
                    limpiarFormulario();

                }
        const resArea = await axiosInstance.get('/colaborador/areas');

console.log('Áreas disponibles:', resArea.data);

setAreas(resArea.data);

            } catch (error) {

                console.error('Error al cargar información:', error);

                setMensajeError(
                    'No fue posible cargar las áreas.'
                );

            } finally {

                setCargandoAreas(false);

            }
        };

        cargarDatos();

    }, [esAbierto, colaAEditar]);


    // =====================================================
    // CERRAR MODAL
    // =====================================================

    const manejarCierre = () => {

        limpiarFormulario();

        if (esCerrado) {
            esCerrado();
        }

    };


    // =====================================================
    // AGREGAR O EDITAR COLABORADOR
    // =====================================================

    const EnviarColaborador = async (e) => {

        e.preventDefault();

        setMensajeError('');
        setMensajeExito('');

        if (!areaPrim) {
            setMensajeError('Debes seleccionar un área.');
            return;
        }

        if (!usuarioGuardado?.id) {
            setMensajeError('No se encontró el usuario autenticado.');
            return;
        }

        const datosColaborador = {

            nombrecompleto: nombre.trim(),
            apellido: apellido.trim(),
            cedula: Number(cedula),
            area: Number(areaPrim),
            cargo: cargo.trim(),

            ...(!esModoEdicion && {
                creadopor: usuarioGuardado.id
            })

        };

        try {

            setCargando(true);

            let respuesta;

            if (esModoEdicion) {

                // ACTUALIZAR COLABORADOR
                respuesta = await axiosInstance.put(
                    `/colaborador/editar/${colaAEditar.id}`,
                    datosColaborador
                );

                setMensajeExito(
                    'Colaborador actualizado exitosamente.'
                );

            } else {

                // REGISTRAR NUEVO COLABORADOR
                respuesta = await axiosInstance.post(
                    '/colaborador/agregarcolaborador',
                    datosColaborador
                );

                setMensajeExito(
                    'Colaborador agregado exitosamente.'
                );

            }

            // Actualizar tabla del componente padre
            if (esAgregarUsuario) {
                esAgregarUsuario(respuesta.data);
            }

            setTimeout(() => {
                manejarCierre();
            }, 1200);

        } catch (error) {

            console.error('Error al procesar colaborador:', error);

            setMensajeError(
                error.response?.data?.mensaje ||
                'No fue posible procesar el colaborador.'
            );

        } finally {

            setCargando(false);

        }

    };


    // =====================================================
    // INTERFAZ
    // =====================================================

    return (

        <Modal
            esAbierto={esAbierto}
            esCerrado={manejarCierre}
            titulo={
                esModoEdicion
                    ? `Editar colaborador: ${colaAEditar?.nombrecompleto || ''}`
                    : 'Agregar nuevo colaborador'
            }
        >

            <form
                onSubmit={EnviarColaborador}
                className="flex flex-col h-full"
            >

                <div className="space-y-5">

                    {/* NOMBRE */}

                    <div className="flex items-center gap-4">

                        <label>Nombre:</label>

                        <input
                            type="text"
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                            className="flex-1 bg-gray-200 p-2 rounded-xl pl-2"
                            placeholder="Ingresa nombre..."
                            required
                        />

                    </div>


                    {/* APELLIDO */}

                    <div className="flex items-center gap-4">

                        <label>Apellido:</label>

                        <input
                            type="text"
                            value={apellido}
                            onChange={(e) => setApellido(e.target.value)}
                            className="flex-1 bg-gray-200 p-2 rounded-xl pl-2"
                            placeholder="Ingresa apellidos..."
                            required
                        />

                    </div>


                    {/* CÉDULA */}

                    <div className="flex items-center gap-4">

                        <label>Cédula:</label>

                        <input
                            type="text"
                            inputMode="numeric"
                            value={cedula}
                            onChange={(e) => setCedula(e.target.value)}
                            className="flex-1 bg-gray-200 p-2 rounded-xl pl-2"
                            placeholder="Ingresa cédula..."
                            required
                        />

                    </div>


                    {/* ÁREA */}

                    <div className="flex items-center gap-4">

                        <label>Área:</label>

                        <select
                            value={areaPrim}
                            onChange={(e) => setAreaPrim(e.target.value)}
                            disabled={cargandoAreas}
                            className="bg-gray-200 flex-1 rounded-xl p-2 pl-2"
                            required
                        >

                            <option value="">
                                {cargandoAreas
                                    ? 'Cargando áreas...'
                                    : 'Selecciona un área'}
                            </option>

                            {areas.map((area) => (

                                <option
                                    value={area.id}
                                    key={area.id}
                                >
                                    {area.nombre}
                                </option>

                            ))}

                        </select>

                    </div>


                    {/* CARGO */}

                    <div className="flex items-center gap-4">

                        <label>Cargo:</label>

                        <input
                            type="text"
                            value={cargo}
                            onChange={(e) => setCargo(e.target.value)}
                            className="flex-1 bg-gray-200 p-2 rounded-xl pl-2"
                            placeholder="Ingresa cargo..."
                            required
                        />

                    </div>

                </div>


                {/* MENSAJES */}

                {mensajeError && (

                    <div className="bg-red-100 text-red-600 p-2 rounded-lg text-sm text-center mt-3">
                        {mensajeError}
                    </div>

                )}

                {mensajeExito && (

                    <div className="bg-green-100 text-green-600 p-2 rounded-lg text-sm text-center mt-3">
                        {mensajeExito}
                    </div>

                )}


                {/* BOTONES */}

                <div className="mt-auto pt-4 flex gap-2">

                    <button
                        type="submit"
                        disabled={cargando || cargandoAreas}
                        className="bg-blue-600 flex-1 p-2 rounded-lg font-bold text-white hover:bg-blue-700 cursor-pointer disabled:opacity-50"
                    >

                        {cargando
                            ? 'Procesando...'
                            : esModoEdicion
                                ? 'Guardar cambios'
                                : 'Agregar colaborador'
                        }

                    </button>

                    <button
                        type="button"
                        onClick={manejarCierre}
                        disabled={cargando}
                        className="rounded-lg bg-gray-300 p-2 hover:bg-gray-400 cursor-pointer font-bold"
                    >
                        Cancelar
                    </button>

                </div>

            </form>

        </Modal>

    );

}

export default ModalAgregarColaborador;
