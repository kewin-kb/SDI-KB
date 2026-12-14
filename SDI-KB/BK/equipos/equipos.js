const express = require('express');
const router = express.Router();
const pool = require('../db');
const verificarToken = require('../validacion/verificacionToken.js');




// TODOS LOS EQUIPOS
router.get('/todosequipos',verificarToken, async (req, res) => {
    try {
    const resultado = await pool.query(`
        SELECT 		
            T0.id AS "idEquipo",
            T1.id AS "idActivo",
            T1.codigo AS "codigoActivo",

            T2.id AS "idTipoEquipo",
            T2.nombre AS "nombreTipoEquipo",

            T3.nombre AS "nombreTipoDisco",
            T4.nombre AS "tipoSitemaOperativo",

            T5.id AS "idEstado",
            T5.nombre AS "tipoEstadoAsignado",

            TO_CHAR(T0.fechacompra, 'YYYY-MM-DD') AS "fechacompra",
            T0.marca,
            T0.hostname,
            T0.modelo,
            T0.serial,
            T0.procesador,
            T0.ram,
            T0.disco,
            T0.tipodisco,
            T0.tiposistope,
            T0.tipoequipo,
            T0.garantia,
			T7.nombrecompleto,
			T7.apellido
			

FROM equipos T0
INNER JOIN activos T1 ON T0.activo_id = T1.id
INNER JOIN tipoequipo T2 ON T0.tipoequipo = T2.id
INNER JOIN tipodisco T3 ON T0.tipodisco=T3.id
INNER JOIN tiposo T4 ON T0.tiposistope=T4.id
INNER JOIN estadoasignado T5 ON T1.estado_id = T5.id
LEFT JOIN asignaciones T6 ON T0.activo_id = T6.activo_id AND T6.estado = 'Activa' AND T6.fecha_devolucion IS NULL
LEFT JOIN colaborador T7 ON T6.usuario_id = T7.id 
ORDER BY T1.id DESC
        
        `);

        res.json(resultado.rows);

    } catch (err) {
        console.log(err.message);
        res.status(500).send('Error al obtener datos');
    }
});




//DETALLE DEL EQUIPO
router.get('/detalle/:id', verificarToken, async (req, res) => {
    try {
        const { id } = req.params;

        const resultado = await pool.query(`
            SELECT
                T0.id AS "idEquipo",
                T1.id AS "idActivo",
                T1.codigo AS "codigoActivo",

                T2.id AS "idTipoEquipo",
                T2.nombre AS "nombreTipoEquipo",

                T3.nombre AS "nombreTipoDisco",
                T4.nombre AS "tipoSistemaOperativo",

                T5.id AS "idEstado",
                T5.nombre AS "tipoEstadoAsignado",

                TO_CHAR(T0.fechacompra, 'YYYY-MM-DD') AS "fechacompra",

                T0.marca,
                T0.hostname,
                T0.modelo,
                T0.serial,
                T0.procesador,
                T0.ram,
                T0.disco,
                T0.tipodisco,
                T0.tiposistope,
                T0.tipoequipo,
                T0.garantia,



                T7.nombrecompleto AS "nombreColaborador",
                T7.apellido AS "apellidoColaborador",
                T7.cargo AS "cargoColaborador",
                T8.nombre AS "areaColaborador",
                TO_CHAR(T6.fecha_asignacion, 'YYYY-MM-DD')AS "fechaAsignacion"

            FROM equipos T0

            INNER JOIN activos T1
                ON T0.activo_id = T1.id

            INNER JOIN tipoequipo T2
                ON T0.tipoequipo = T2.id

            INNER JOIN tipodisco T3
                ON T0.tipodisco = T3.id

            INNER JOIN tiposo T4
                ON T0.tiposistope = T4.id

            INNER JOIN estadoasignado T5
                ON T1.estado_id = T5.id

            LEFT JOIN asignaciones T6
                ON T0.activo_id = T6.activo_id

            LEFT JOIN colaborador T7
                ON T6.usuario_id = T7.id
            
            LEFT JOIN areas T8
				ON T7.area = T8.id

            

            WHERE T0.id = $1
        `, [id]);

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Equipo no encontrado'
            });
        }

        res.json(resultado.rows[0]);

    } catch (error) {
        console.error('Error al consultar detalle:', error.message);

        res.status(500).json({
            mensaje: 'Error al obtener el detalle del equipo'
        });
    }
});




//VER HISTORIAL DE EQUIPO
router.get('/historial/:activo_id',verificarToken,async (req,res) =>{
    try{
        const {activo_id} =req.params;
        const resultado = await pool.query(`
            SELECT
                H.id,
                H.activo_id,
                H.accion,
                H.campo_modificado,
                H.valor_anterior,
                H.valor_nuevo,
                TO_CHAR(H.fecha, 'DD-MM-YYYY') AS "fecha",
                H.observacion,
                U.nombre AS usuario
            FROM historial H
            LEFT JOIN usuarios U ON H.usuario_id = U.id
            WHERE H.activo_id = $1
            ORDER BY H.fecha DESC
            `,[activo_id]);

            res.json(resultado.rows);
    }catch(error){
        console.error('Erro al obtener historial:',error);
        res.status(500).json({
            mensaje: 'Error al obtener historial'
        });
    }
});


//TIPOS DE EQUIPOS
router.get('/tipo',verificarToken, async (req, res) =>{
    try{
        const resultado = await pool.query('SELECT * FROM tipoequipo ORDER BY nombre ASC');
        res.json(resultado.rows);
    }catch(err){
        console.log(err.message);
        res.status(500).send('Error al obtener datos')
    }
});


//TIPOS DE DISCOS
router.get('/disco',verificarToken, async(req,res)=>{
    try{
        const resultado = await pool.query('SELECT * FROM tipodisco ORDER BY nombre ASC');
        res.json(resultado.rows);
    }catch(err){
        console.log(err.message);
        res.status(500).send('Error al obtener datos')
    }
});

//TIPOS SISTEMA OPERATIVO
router.get('/so',verificarToken, async(req,res)=>{
    try{
        const resultado = await pool.query('SELECT * FROM tiposo ORDER BY nombre ASC');
        res.json(resultado.rows);
    }catch(err){
        console.log(err.message);
        res.status(500).send('Error al obtener datos')
    }
});

//AGREGAR EQUIPOS
router.post('/agregarequipo',verificarToken, async (req, res) => {
    const {
        tipoequipo,
        marca,
        hostname,
        modelo,
        serial,
        procesador,
        ram,
        disco,
        tipodisco,
        tiposistope,
        fechacompra,
        garantia,
        usuario_id
    } = req.body;

    // Validar los campos obligatorios
    if (
        tipoequipo == null ||
        !marca ||
        !hostname ||
        !modelo ||
        !serial ||
        !procesador ||
        ram == null ||
        disco == null ||
        tipodisco == null ||
        tiposistope == null ||
        !fechacompra ||
        garantia == null ||
        usuario_id == null
    ) {
        return res.status(400).json({
            mensaje: 'Todos los datos son obligatorios'
        });
    }
    const client = await pool.connect();

    try {
        await client.query('BEGIN');
//validar hostname
        const verHostname = await client.query('SELECT id FROM equipos WHERE hostname= $1 AND tipoequipo= $2',[hostname, tipoequipo] );
        if(verHostname.rows.length > 0){
        await client.query('ROLLBACK');
        return res.status(400).json({mensaje:'Validar hostname, ya registrado'});
        };
//validar serial
        const verSerial = await client.query('SELECT id FROM equipos WHERE serial= $1 AND tipoequipo= $2',[serial, tipoequipo]);
        if(verSerial.rows.length > 0){
        await client.query('ROLLBACK');
        return res.status(400).json({mensaje:'Validar serial, ya registrado'});
        }



//cAsignar estado activo
    const tipoActivo = await client.query(
        `
        SELECT id
        FROM tipoactivo
        WHERE nombre = 'Equipo'
        AND activo = true
        LIMIT 1
        `
        );

        if(tipoActivo.rows.length === 0){
            await client.query('ROLLBACK');
            return res.status(400).json({
                mensaje:'No existe el tipo de activo Equipo'
            });
        }
        const tipoActivoId = tipoActivo.rows[0].id;
   
//Asignar estado inicial
    const estadoInicial = await client.query(
        `
        SELECT id
        FROM estadoasignado
        WHERE nombre = 'Disponible'
        AND activo=true
        LIMIT 1
        `
         );
        if (estadoInicial.rows.length === 0){
            await client.query('ROLLBACK');
            return res.status(400).json({
                mensaje:'Noexiste el estado disponible'
            });
        }
        const estadoId = estadoInicial.rows[0].id;


//crear activo

    const codigoTemporal = `TEMP-${Date.now()}`;

    const nuevoActivo = await client.query(
        `
    INSERT INTO activos (
        codigo,
        tipoactivo_id,
        estado_id
        )
    VALUES (
        $1,
        $2,
        $3
    )
    RETURNING id
         `,
         [
            codigoTemporal,
            tipoActivoId,
            estadoId
         ]
        );
    const activoId = nuevoActivo.rows[0].id;


//generar codigo activos
    const codigoActivo =
    `ACT-${String(activoId).padStart(6,'0')}`;

    await client.query(
        `
        UPDATE activos 
        SET codigo = $1
        WHERE id= $2
        `,
        [codigoActivo,activoId]
    );

//crear nuevo equipo
    const nuevoEquipo = await client.query(
        `
    INSERT INTO equipos (
        activo_id,
        tipoequipo,
        marca,
        hostname,
        modelo,
        serial,
        procesador,
        ram,
        disco,
        tipodisco,
        tiposistope,
        fechacompra,
        garantia
        )
    VALUES (
        $1, $2, $3, $4, $5,$6, $7, $8, $9, $10,$11, $12, $13
    )
    RETURNING *
    `,[
        activoId,
        tipoequipo,
        marca,
        hostname,
        modelo,
        serial,
        procesador,
        ram,
        disco,
        tipodisco,
        tiposistope,
        fechacompra,
        garantia
    ]
    );
//Crear historial
    await client.query(
        `
    INSERT INTO historial (
        activo_id,
        usuario_id,
        accion,
        observacion
        )
    VALUES(
        $1,
        $2,
        'CREACIÓN',
        'Creacion del activo y equipo'
    )
    `,
    [
            activoId,
            usuario_id
    ]
    );
//Confirmacion
    await client.query('COMMIT');
    res.status(201).json({
        mensaje: 'Equipo creado correctamente',
        activo: {
            id: activoId,
            codigo: codigoActivo
        },
        equipo: nuevoEquipo.rows[0]
    });
}catch(error){
    await client.query('ROLLBACK');
    console.log('Error al agregar equipo:', error);

    res.status(500).json ({
        mensaje:'Error al agregar equipo',
        error: error.message
    });
}finally{
    client.release();
}


});


//ACTUALIZAR EQUIPO
router.put('/editar/:id',verificarToken, async(req,res) => {
    const { id } = req.params;
    const {
        tipoequipo,
        marca,
        hostname,
        modelo,
        serial,
        procesador,
        ram,
        disco,
        tipodisco,
        tiposistope,
        fechacompra,
        garantia,
        usuario_id
    } = req.body;
     if (
        tipoequipo == null ||
        !marca ||
        !hostname ||
        !modelo ||
        !serial ||
        !procesador ||
        ram == null ||
        disco == null ||
        tipodisco == null ||
        tiposistope == null ||
        !fechacompra ||
        garantia == null ||
        usuario_id == null
     )  {
        return res.status(400).json({
            mensaje:'Todos los datos son obligatorios'
        });
     } 
     const client = await pool.connect();
     try{
        await client.query('BEGIN');
    const equipoActual = await client.query(
    `SELECT 
        id,
        activo_id,
        tipoequipo,
        marca,
        modelo,
        serial,
        hostname,
        procesador,
        ram,
        disco,
        tipodisco,
        tiposistope,
        fechacompra,
        garantia
    FROM equipos
        WHERE id= $1
        `, [id]);
    if(equipoActual.rows.length === 0){
        await client.query('ROLLBACK');

        return res.status(404).json({
            mensaje:'El equipo no existe'
        });
    }
    const anterior = equipoActual.rows[0];

    // Obtener nombres de los campos que son relaciones
    const tiposEquipo = await client.query(`
     SELECT id, nombre
        FROM tipoequipo
        WHERE id IN ($1, $2)
    `, [
        anterior.tipoequipo,
        tipoequipo
        ]);

    const tiposDisco = await client.query(`
    SELECT id, nombre
    FROM tipodisco
    WHERE id IN ($1, $2)
`, [
    anterior.tipodisco,
    tipodisco
]);

const tiposSistema = await client.query(`
    SELECT id, nombre
    FROM tiposo
    WHERE id IN ($1, $2)
`, [
    anterior.tiposistope,
    tiposistope
]);


const mapaTipoEquipo = {};

tiposEquipo.rows.forEach(tipo => {
    mapaTipoEquipo[tipo.id] = tipo.nombre;
});

const mapaTipoDisco = {};

tiposDisco.rows.forEach(tipo => {
    mapaTipoDisco[tipo.id] = tipo.nombre;
});

const mapaTipoSistema = {};

tiposSistema.rows.forEach(tipo => {
    mapaTipoSistema[tipo.id] = tipo.nombre;
});

    const verHostname = await client.query(
    `SELECT id
        FROM equipos
        WHERE hostname = $1
        AND tipoequipo = $2
        AND id <> $3
    `,[
        hostname,
        tipoequipo,
        id
    ]);

    if (verHostname.rows.length >0){
        await client.query('ROLLBACK');
        return res.status(400).json({
            mensaje:'Validar hostname, ya registrado'
        });
    }

    const verSerial = await client.query(
        `SELECT id
        FROM equipos
        WHERE serial = $1
        AND tipoequipo = $2
        AND id <> $3
        `,[
            serial,
            tipoequipo,
            id
        ]);
        if(verSerial.rows.length > 0){
            await client.query('ROLLBACK');
            return res.status(400).json({
                mensaje:'Validar serial, ya registrado'
            });
        }
// actualizar equipo
        const equipoActualizado = await client.query(
            `
            UPDATE equipos
            SET
                tipoequipo = $1,
                marca = $2,
                hostname = $3,
                modelo = $4,
                serial = $5,
                procesador = $6,
                ram = $7,
                disco = $8,
                tipodisco = $9,
                tiposistope = $10,
                fechacompra = $11,
                garantia = $12
            WHERE id = $13
            RETURNING *
            `,[
                tipoequipo,
                marca,
                hostname,
                modelo,
                serial,
                procesador,
                ram,
                disco,
                tipodisco,
                tiposistope,
                fechacompra,
                garantia,
                id
            ]);
//Registrar cambio tabla de historial
    const nuevo = equipoActualizado.rows[0];
    const cambios =[
        {
        campo: 'Tipo de equipo',
        anterior: mapaTipoEquipo[anterior.tipoequipo],
        nuevo: mapaTipoEquipo[nuevo.tipoequipo]
        },{
            campo: 'marca',
            anterior: anterior.marca,
            nuevo: nuevo.marca
        },{
            campo:'hostname',
            anterior: anterior.hostname,
            nuevo: nuevo.hostname
        },{
            campo:'modelo',
            anterior: anterior.modelo,
            nuevo: nuevo.modelo
        },{
            campo:'serial',
            anterior: anterior.serial,
            nuevo: nuevo.serial
        },{
            campo:'procesador',
            anterior: anterior.procesador,
            nuevo: nuevo.procesador
        },{
            campo:'ram',
            anterior: anterior.ram,
            nuevo: nuevo.ram
        },{
            campo:'disco',
            anterior: anterior.disco,
            nuevo: nuevo.disco
        },{
            campo: 'Tipo de disco',
            anterior: mapaTipoDisco[anterior.tipodisco],
            nuevo: mapaTipoDisco[nuevo.tipodisco]
        },{
            campo: 'Sistema operativo',
            anterior: mapaTipoSistema[anterior.tiposistope],
            nuevo: mapaTipoSistema[nuevo.tiposistope]
        },{
            campo:'fechacompra',
            anterior: anterior.fechacompra,
            nuevo: nuevo.fechacompra
        },{
            campo:'garantia',
            anterior: anterior.garantia,
            nuevo: nuevo.garantia
        }
    ];
    for(const cambio of cambios){
        if(
            String(cambio.anterior ?? '') !==
            String(cambio.nuevo ?? '')
        ){
            await client.query(
            `
            INSERT INTO historial(
            activo_id,
            usuario_id,
            accion,
            campo_modificado,
            valor_anterior,
            valor_nuevo
            )
            VALUES(
            $1,
            $2,
            'EDICION',
            $3,
            $4,
            $5
            )
            `,[
                anterior.activo_id,
                usuario_id,
                cambio.campo,
                String(cambio.anterior ?? ''),
                String(cambio.nuevo ?? '')
            ]);
        }
    }
    await client.query('COMMIT');
    res.status(200).json({
        mensaje: 'Equipo actualizado correctamente',
        equipo: equipoActualizado.rows[0]
    });
     }catch(error){
        await client.query('ROLLBACK');
        console.log('Error al editar equipo:', error);
        res.status(500).json({
            mensaje: 'Error al editar equipo',
            error:error.message
        });
     }finally{
        client.release();
     }
});

module.exports = router;