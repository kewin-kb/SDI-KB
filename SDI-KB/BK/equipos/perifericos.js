const express = require('express');
const router = express.Router();
const pool = require('../db.js');
const verificarToken = require('../validacion/verificacionToken.js');

//AGREGAR UN NUEVO MONITOR
router.post('/registrar',verificarToken,async(req,res)=>{
    const{
        marca,
        modelo,
        serial,
        tamano,
        condicion,
        fechaCompra,
        garantia,
        usuario_id
    } = req.body;
    if(
        !marca ||
        !modelo ||
        !serial ||
        !tamano ||
        !condicion ||
        !usuario_id
    
    ){
        return res.status(400).json({
            mensaje:'Validar campos'
        });
    }
    const cliente = await pool.connect();
//VALIDAR SERIAL QUE NO ESTE REPETIDO
    try{
        await cliente.query('BEGIN');
        const verSerial = await cliente.query('SELECT id FROM monitor WHERE serial=$1',[serial]);

        if (verSerial.rows.length >0){
            await cliente.query('ROLLBACK');
            return res.status(400).json({mensaje:'Validar serial, ya registrado'});
        };

//ASIGNAR ESTADO ACTIVO
    const tipoActivo = await cliente.query(
        `
        SELECT id
        FROM tipoactivo
        WHERE nombre = 'Monitor'
        AND activo = true
        LIMIT 1
        `
    );
    const tipoActivoId = tipoActivo.rows[0].id;

//ASIGNAR ESTADO INICIAL
    const estadoInicial = await cliente.query(
        `
        SELECT id
        FRom estadoasignado
        WHERE nombre = 'Disponible'
        AND activo=true
        LIMIT 1
        `
    );
    const estadoId = estadoInicial.rows[0].id;

//CREAR ACTIVO
    const codigoTemporal = `TEMP-${Date.now()}`;

    const nuevoActivo = await cliente.query(
        `
        INSERT INTO activos(
        codigo,
        tipoactivo_id,
        estado_id
        )
        VALUES ($1,$2,$3)
        RETURNING id`,
        [codigoTemporal,tipoActivoId,estadoId]);

    const activoId = nuevoActivo.rows[0].id;

//GENERAR CODIGO ACTIVOS
    const codigoActivo =
        `MON-${String(activoId).padStart(6,'0')}`;
    await cliente.query(
        `
        UPDATE activos
        SET codigo = $1
        WHERE id=$2
        `, [codigoActivo,activoId]
    );
//CREAR NUEVO EQUIPO
    const nuevoEquipo = await cliente.query(
        `
        INSERT INTO monitor(
        marca,modelo,serial,tamano,condicion,fecha_compra,garantia,activo_id
        )
        VALUES ( $1,$2,$3,$4,$5,$6,$7,$8)RETURNING *         `,
        [
            marca,modelo,serial,tamano,condicion,fechaCompra,garantia,activoId
        ]
    );

//REGISTRAR HISTORIAL
    await cliente.query(
        `
    INSERT INTO historial (
        activo_id,
        usuario_id,
        accion,
        observacion
        )
    VALUES(
    $1,$2,'CREACIÓN', 'Creacion del monitor'
    )`,
    [activoId,usuario_id]
    );
//VALIDACION
    await cliente.query('COMMIT');
    res.status(201).json({
        mensaje: 'Monitor creado correctamentee',
        equipo: nuevoEquipo.rows[0]
    });

    }catch(err){
        await cliente.query('ROLLBACK');
        console.log('Erroa al agregar monitorr:',err);

        res.status(500).json({
            mensaje:'Error al agregar monitorr',
            error: err.message
        });

    }finally{
        cliente.release();
    }
})

module.exports = router;