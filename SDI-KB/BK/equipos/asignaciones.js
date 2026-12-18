const express = require('express');
const router = express.Router();
const pool = require('../db');
const verificarToken = require('../validacion/verificacionToken');




router.get('/actual/:activoId', verificarToken, async (req, res) => {
    try {
        const { activoId } = req.params;

        const resultado = await pool.query(`
            SELECT
                T6.usuario_id AS "idColaborador",
                T7.nombrecompleto,
                T7.apellido
            FROM asignaciones T6
            INNER JOIN colaborador T7
                ON T6.usuario_id = T7.id
            WHERE T6.activo_id = $1
            ORDER BY T6.id DESC
            LIMIT 1
        `, [activoId]);

        if (resultado.rows.length === 0) {
            return res.json({
                asignado: false,
                colaborador: null
            });
        }

        return res.json({
            asignado: true,
            colaborador: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error consultando asignación:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar la asignación actual'
        });
    }
});


router.post('/asignar',verificarToken, async (req,res)=>{
    const {
        activo_id,
        colaborador_id,
        observacion,
        usuario_asigna_id
    }=req.body;
    if(
        activo_id == null ||
        colaborador_id == null ||
        usuario_asigna_id == null
    ){
        return res.status(400).json({
            mensaje: 'todos los campos con obligatirios'
        });
    }

    const client = await pool.connect();
    try{
        await client.query('BEGIN');
        const activo = await client.query(
            `
            SELECT 
            T0.id,
            T0.codigo,
            T0.estado_id,
            T1.nombre AS estado
            FROM activos T0
            INNER JOIN estadoasignado T1 ON T0.estado_id = T1.id
            WHERE T0.id= $1
            `, [activo_id]);
        if (activo.rows.length === 0){
            await client.query('ROLLBACK');
            return res.status(404).json({
                mensaje: 'El activo no existe'
            });
        }
        const datosActivo = activo.rows[0];

        if (datosActivo.estado !== 'Disponible'){
            await client.query('ROLLBACK');
            return res.status(400).json({
                mensaje: `El activo ${datosActivo.codigo} no esta disponible. Estado actual: ${datosActivo.estado}`
            });
        }

        const colaborador = await client.query(`
            SELECT
            id,
            nombrecompleto
            FROM colaborador
            WHERE id= $1
            `, [colaborador_id]);
            if (colaborador.rows.length === 0) {

            await client.query('ROLLBACK');

            return res.status(404).json({
                 mensaje: 'El colaborador no existe'
            });
}

        const asignacionActiva = await client.query(`
        SELECT id
        FROM asignaciones
        WHERE activo_id = $1
        AND estado = 'Activa'
        `,[activo_id]);

        if (asignacionActiva.rows.length > 0){
            await client.query('ROLLBACK');
            return res.status(400).json({
                mensaje:'El equipo ya tiene una asignacion activa'
            });
        }
        const nuevaAsignacion = await client.query(`
        INSERT INTO asignaciones(
            activo_id,
            usuario_id,
            observacion,
            usuario_asigna_id)
        VALUES(
            $1,
            $2,
            $3,
            $4
            )
            RETURNING *
            `,[
                activo_id,
                colaborador_id,
                observacion || null,
                usuario_asigna_id
            ]);
        const estadoAsignado = await client.query(`
        SELECT id
        FROM estadoasignado
        WHERE nombre= 'Asignado'
        AND  activo = true
        LIMIT 1
        `);
        if (estadoAsignado.rows.length === 0){
            await client.query('ROLLBACK');
            return res.status(400).json({
                mensaje:'No existe el estado Asignado'
            });
        }
        const estadoAsignadoId = estadoAsignado.rows[0].id;

        await client.query(`
            update activos
            SET estado_id = $1
            WHERE id= $2
            `,[
                estadoAsignadoId,
                activo_id
            ]);
        await client.query(`
            INSERT INTO historial(
            activo_id,
            usuario_id,
            accion,
            observacion)
            VALUES(
                $1,
                $2,
                'ASIGNACION',
                $3
            ) `, [
                activo_id,
                usuario_asigna_id,
                observacion || `Activo asignado a colaborador ${colaborador_id}`
            ]);

            await client.query('COMMIT');
            res.status(201).json({
                mensaje:'Equipo asignado correctamente',
                asignacion: nuevaAsignacion.rows[0],
                activo:{
                    id: activo_id,
                    codigo: datosActivo.codigo,
                    estado: 'Asginado'
                },
                colaborador: colaborador.rows[0]
            });
    }catch(error) {

    await client.query('ROLLBACK');

    console.error('=================================');
    console.error('ERROR AL ASIGNAR EQUIPO');
    console.error('Mensaje:', error.message);
    console.error('Código:', error.code);
    console.error('Detalle:', error.detail);
    console.error('Hint:', error.hint);
    console.error('Tabla:', error.table);
    console.error('Columna:', error.column);
    console.error('=================================');

    res.status(500).json({
        mensaje: 'Error al asignar equipo',
        error: error.message
    });

} finally {

    client.release();
    } 
});



router.put('/liberar/:activoId', verificarToken, async (req, res) => {

    const { activoId } = req.params;

    const conexion = await pool.connect();

    try {

        await conexion.query('BEGIN');

        // 1. Buscar y finalizar la asignación activa
        const asignacion = await conexion.query(`
            UPDATE asignaciones
            SET
                fecha_devolucion = CURRENT_TIMESTAMP,
                estado = 'Finalizada'
            WHERE activo_id = $1
              AND estado = 'Activa'
              AND fecha_devolucion IS NULL
            RETURNING id, usuario_id
        `, [activoId]);

        if (asignacion.rowCount === 0) {

            await conexion.query('ROLLBACK');

            return res.status(404).json({
                mensaje: 'El equipo no tiene una asignación activa.'
            });
        }

        // 2. Buscar el estado Disponible
        const estadoDisponible = await conexion.query(`
            SELECT id
            FROM estadoasignado
            WHERE LOWER(nombre) = LOWER('Disponible')
            LIMIT 1
        `);

        if (estadoDisponible.rowCount === 0) {

            await conexion.query('ROLLBACK');

            return res.status(400).json({
                mensaje: 'No existe el estado Disponible en la base de datos.'
            });
        }

        // 3. Actualizar el estado del activo
        await conexion.query(`
            UPDATE activos
            SET estado_id = $1
            WHERE id = $2
        `, [
            estadoDisponible.rows[0].id,
            activoId
        ]);

        await conexion.query('COMMIT');

        return res.json({
            mensaje: 'Equipo liberado correctamente.',
            asignacion: asignacion.rows[0]
        });

    } catch (error) {

        await conexion.query('ROLLBACK');

        console.error('Error al liberar equipo:', error.message);

        return res.status(500).json({
            mensaje: 'Error al liberar el equipo.'
        });

    } finally {

        conexion.release();

    }

});


//OBTENER LOS COLABORADORES
router.get('/colaboradores',verificarToken, async (req,res)=>{
    try{
        const resultado = await pool.query(
            `
            SELECT *
            FROM colaborador
            ORDER BY nombrecompleto ASC
            `);
            res.json(resultado.rows);
    }catch(error){
        console.log(
            'Error al obtener colaboradores:', error
        );
        res.status(500).json({
            mensaje: 'Error al obtener colaboradores'
        });
    }
});

//OBTENER PERIFERICOS
router.get('/monitor',verificarToken,async(req,res)=>{
    try{
        const {tipo,buscar} = req.query;

        const resultado = await pool.query(
            `
            SELECT
            a."id",
            a."codigo",
            a."tipoactivo_id" as "activo",
            m."marca",
            m."serial",
            m."modelo",
            m."tamano"
            FROM activos a

            INNER JOIN tipoactivo ta ON a."tipoactivo_id"=ta."id" 
            LEFT JOIN monitor m ON a."id"=m."activo_id"

            WHERE ta."nombre"= $1
            AND ($2::TEXT IS NULL OR m."serial" ILIKE '%' || $2 ||'%')
            ORDER BY a.codigo
            `,[tipo,buscar || null]);
            res.json(resultado.rows);
    }catch(err){
        console.error(err);
        res.status(500).json({mensaje:"Error al consultar activo"});
    }
})


//
router.get('/disponibles',verificarToken,async(req,res) =>{
    try{
        const {tipo,buscar} = req.query;
        const resultado = await pool.query(`
        SELECT
            a.id,
            a.codigo,
            a.tipoactivo_id,
            ta.nombre AS tipoactivo,
            a.estado_id,
            ea.nombre AS estado
        FROM activos a
            INNER JOIN tipoactivo ta on ta.id=a.tipoactivo_id
            INNER JOIN estadoasignado ea ON ea.id = a.estado_id
        WHERE a.estado_id = 1
            AND ($1::VARCHAR IS NULL OR ta.nombre = $1)
            AND ($2::VARCHAR IS NULL OR a.codigo ILIKE '%' || $2 || '%')
        ORDER BY a.tipoactivo ASC
        `,[
            tipo || null,
            buscar || null
        ]);
        res.json(resultado.rows);

    }catch(error){
        console.error('Error consultado activos disponibles:',error);
        res.status(500).json({
            mensaje:'Error al consultar los activos disponibles'
        });

    }
});


router.get('/',verificarToken,async(req,res)=>{
    try{
        const resultado = await pool.query(`
    SELECT
        asi.id AS asignacion_id,
        asi.activo_id,
        a.codigo,
        ta.nombre AS tipoactivo,
        
        asi.usuario_id AS colaborador_id,
        c.nombrecompleto,
        c.apellido,
        c.cedula,

        asi.fecha_asignacion,
        asi.fecha_devolucion,
        asi.estado,
        asi.observacion,

        asi.usuario_asigna_id,
        u.nombre AS responsable_nombre,
        u.usuario AS responsable_usuario

    FROM asignaciones asi
        INNER JOIN activos a ON a.id = asi.activo_id
        INNER JOIN tipoactivo ta ON ta.id = a.tipoactivo_id
        INNER JOIN colaborador c ON c.id = asi.usuario_id
        LEFT JOIN usuarios u ON u.id = asi.usuario_asigna_id

    ORDER BY asi.fecha_asignacion DESC;
        `);
        res.json(resultado.rows);


    }catch(error){
        console.error('Error consultado asignaciones:',error);

        res.status(500).json({
            mensaje:'Error al consultar las asignaciones.'
        });
    }
})

router.post('/entregar',verificarToken,async(req,res)=>{
    const {colaborador_id,activos,observacion} = req.body;
    const usuarioSistemaId = req.usuario.id;

//VALIDAR USUARIO
    if(
        !colaborador_id ||
        !Number.isInteger(Number(colaborador_id))){
            return res.status(400).json({
                mensaje:'Debe seleccionar un colaborador valido'
            });
        }
        if(
            !Array.isArray(activos)||
            activos.length === 0 ||
            activos.some(id => !Number.isInteger(Number(id)) || Number(id)<=0)
        ){
            return res.status(400).json({
                mensaje:'Debe seleccionar una lista valida de activos'
            });
        }
    const activosSolicitados = [...new Set(activos.map(Number))];
    const conexion = await pool.connect();
    try{
        await conexion.query('BEGIN');
//VALIDAR COLABORADOR CON BD  
    const colaborador = await conexion.query(`
            SELECT id
            FROM colaborador
            WHERE id= $1
            FOR UPDATE
            `,[Number(colaborador_id)]);

        if(colaborador.rowCount ===0){
            throw new Error('El colaborador seleccionado no existe');
        }

    const componentes = await conexion.query(`
            SELECT 
                ac.activo_componente_id
            FROM activo_componentes ac
                INNER JOIN equipos e ON e.activo_id = ac.activo_principal_id
            WHERE ac.activo_principal_id = ANY($1::INTEGER[])
                AND ac.fecha_desvinculacion IS NULL
                AND e.tipoequipo IN (1,3)
            `,[activosSolicitados]);

        const idsComponentes = componentes.rows.map(
            fila => fila.activo_componente_id
        );

        const todosLosActivos = [
            ...new Set([
                ...activosSolicitados,
                ...idsComponentes
            ])
        ];

    const resultadoActivos = await conexion.query(`
            SELECT
                id,
                codigo,
                estado_id
            FROM activos
            WHERE id = ANY($1::INTEGER[])
            ORDER BY id
            FOR UPDATE
            `,[todosLosActivos]);
        if (resultadoActivos.rowCount == todosLosActivos.length){
            throw new Error('Uno o varios activos no existen');
        }
        const noDisponible = resultadoActivos.rows.filter(
            activo => activo.estado_id !==1
        );
        if(noDisponible.length >0){
            throw new Error(
                `Los siguientes activos no estan disponibles: ${noDisponible.map(a=> a.codigo).json(',')}
                `
            );
        }
    const asignacionesActivas = await conexion.query(`
        SELECT activo_id
        FROM asignaciones
        WHERE activo_id = ANY($1::INTEGER[])
            AND estado = 'Activa'
        `,[todosLosActivos]);
    if (asignacionesActivas.rowCount > 0){
        throw new Error(
            'Uno o varios activos ya tienen una asignacion activa'
        );
    }

    const entregados = [];
    for (const activo of resultadoActivos.rows){
        const nuevaAsignacion = await conexion.query(`
            INSERT INTO asignaciones(
            activo_id,
            usuario_id,
            fecha_asignacion,
            estado,
            observacion,
            usuario_asigna_id
            )
            VALUES(
            $1,$2,CURRENT_TIMESTAMP,'Activa',$3,$4) RETURNING id`,
            [activo.id,Number(colaborador_id),observacion || null, usuarioSistemaId
            ]);
//ACTUALIZACION ESTADO DE ASIGNADO
        await conexion.query(`
            UPDATE activos
            SET estado_id=2
            WHERE id = $1
            `,[activo.id]);
//REGISTRAR HISTORIAL
        await conexion.query(`
            INSER INTO historial (
                usuario_id,
                accion,
                campo_modificado,
                valor_anterior,
                valor_nuevo,
                fecha,
                activo_id,
                observacion
            )
            VALUES (
                $1,
                'ASIGNACIÓN',
                'Estado',
                'Disponible',
                'Asignado',
                CURRENT_TIMESTAMP,
                $2,
                $3
            )
            `[
                usuarioSistemaId,
                activo.id,
                observacion || 'Entrega de activo'
            ]);
        entregados.push({
            activo_id:activo.id,
            codigo: activo.codigo,
            asignacion_id: nuevaAsignacion.rows[0].id
        });
    }
//CONFIRMADO
    await conexion.query('COMMIT');
        res.status(201).json({
            mensaje: 'Asignacion realizada correctamente',
            colaborador_id: Number(colaborador_id),
            cantidad_activos: entregados.length,
            activos: entregados
        });

    }catch(err){
        await conexion.query('ROLLBACK');
        console.error('Erro realizando asignacion',err);
        res.status(400).json({
            mensaje:err.message||'No fue posible realizar asignacion'
        });
    }finally{
        conexion.release();
    }
})
module.exports = router;