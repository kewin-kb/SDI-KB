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
        condicion === undefined ||
        condicion === null ||
        !usuario_id
    
    ){
        return res.status(400).json({
            mensaje:'Validar campos'
        });
    }

    if (
    condicion === true &&
    (!fechaCompra || !garantia || Number(garantia) <= 0)
    ) {
    return res.status(400).json({
        mensaje: 'Debe ingresar la fecha de compra y la garantía'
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
    $1,$2,'CREACIÓN', 'Registro del monitor'
    )`,
    [activoId,usuario_id]
    );
//VALIDACION
    await cliente.query('COMMIT');
    res.status(201).json({
        mensaje: 'Monitor creado correctamente',
        equipo: nuevoEquipo.rows[0]
    });

    }catch(err){
        await cliente.query('ROLLBACK');
        console.log('Erroa al agregar monitorr:',err);

        res.status(500).json({
            mensaje:'Error al agregar monitor',
            error: err.message
        });

    }finally{
        cliente.release();
    }
})

router.get('/tipoperiferi',verificarToken,async(req,res)=>{
    try{
        const respuesta = await pool.query(
            'SELECT * FROM tipoperiferico'  );
            res.json(respuesta.rows);
    }catch(err){
        console.log(err.message);
        res.status(500).send('Error al obtener datos')
    }
})


router.post('/registrarPeri',verificarToken,async(req,res) =>{
    const{
        marca,
        modelo,
        serial,
        tipo_periferico,
        condicion,
        fechaCompra,
        garantia,
        usuario_id
    } = req.body;
    if(
        !marca||
        !modelo||
        !serial||
        !tipo_periferico||
        
        condicion === undefined ||
        condicion === null ||
        !usuario_id
    ){
        return res.status(400).json({
            mensaje:'Validar todos los campos'
        });
    }
    if (
        condicion ===true &&
        (!fechaCompra || !garantia || Number(garantia)<=0)
    ){
        return res.status(400).json({
            mensaje:'Debe de ingresar la fecha de compra y garantia'
        })
    }
    const respuesta = await pool.connect();
//VALIDAR SERIAL QUE NO SE REPITA
    try{
    await respuesta.query('BEGIN');
    const verSerial = await respuesta.query('SELECT id from perifericos WHERE serial=$1 AND tipo_perife_id=$2',[serial,tipo_periferico]);

        if(verSerial.rows.length > 0){
            await respuesta.query('ROLLBACK');
            return res.status(400).json({mensaje:'Validar serial, ya registrado'});
        };
//ASIGNAR ESTADO ACTIVO
    const tipoActivo = await respuesta.query(
        `
        SELECT id FROM tipoactivo WHERE nombre = 'Periferico' AND activo = true LIMIT 1
        `
    );
    const tipoActivoId = tipoActivo.rows[0].id;

//ESTADO INICIAL
    const estadoInicial = await respuesta.query(
        `
        SELECT id FROM estadoasignado WHERE nombre = 'Disponible' AND activo=true LIMIT 1
        `
    );
    const estadoId = estadoInicial.rows[0].id;

//CREAR ACTIVO
    const codigoTemporal = `TEMP-${Date.now()}`;

    const nuevoActivo = await respuesta.query(
        `
        INSERT INTO activos(
        codigo, tipoactivo_id,estado_id
        )VALUES($1,$2,$3)
        RETURNING id
        `,
        [codigoTemporal,tipoActivoId,estadoId]);

    const activoId = nuevoActivo.rows[0].id;

//GENERAR CODIGO ACTIVO
    const codigoActivo = `PER-${String(activoId).padStart(6,0)}`;
    await respuesta.query(
        `
        UPDATE activos SET codigo = $1 WHERE id=$2 `,
        [codigoActivo,activoId]
    );
//CREAR UN NUEVO EQUIPO
    const nuevoEquipo = await respuesta.query(
        `
        INSERT INTO perifericos(
        marca,modelo,serial,tipo_perife_id,activo_id,condicion,fechacompra,garantia
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *
        `,
        [marca,modelo,serial,tipo_periferico,activoId,condicion,fechaCompra,garantia]
    );
//REGISTRAR HISTORIAL
    await respuesta.query(
        `
        INSERT INTO historial (
        activo_id,
        usuario_id,
        accion,
        observacion
        )
        VALUES($1,$2,'CREACIÓN','Registro del periferico')
        `, [activoId,usuario_id]
    );
//VALIDACION
    await respuesta.query('COMMIT');
    res.status(201).json({
        mensaje:'Periferico creado correctamente',
        equipo: nuevoEquipo.rows[0]
    });
    }catch(err){
        await respuesta.query('ROLLBACK');
        console.error('Error al agregar periferico'.err);

        res.status(500).json({
            mensaje:'Error al agregar periferico',
            error:err.message
        });
    }finally{
        respuesta.release();
    }
})


module.exports = router;