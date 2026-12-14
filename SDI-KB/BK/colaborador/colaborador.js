const express = require ('express');
const router = express.Router();
const pool = require('../db');

router.get('/areas',async(req,res)=>{
    try{
        const resultado = await pool.query('SELECT * FROM areas ORDER BY nombre ASC');
        res.json(resultado.rows);
    }catch(err){
        console.log(err.message);
        res.status(500).send('Error al obtener datos')
    }
});

router.post('/agregarcolaborador',async(req,res)=>{
    const{
        nombrecompleto,
        apellido,
        cedula,
        area,
        cargo,
        creadopor
    }=req.body;
    if(
        !nombrecompleto||
        !apellido||
        !cedula||
        !area||
        !cargo||
        !creadopor
    ){
        return res.status(400).json({
            mensaje: 'Todos los datos son obligatorios'
        });
    }
    try{
        const fechaRegistroActual = new Date();
        const verCedular = await pool.query('SELECT * FROM colaborador WHERE cedula=$1',[cedula]);
        if(verCedular.rows.length>0){
            return res.status(400).json({mensaje:'Validar cedula, ya registrada'});
        };

        const nuevoColaborador = await pool.query(
            `INSERT INTO colaborador(
            nombrecompleto,
            apellido,
            cedula,
            area,
            cargo,
            creadopor,
            fecharegistro
            )
            VALUES(
            $1,$2,$3,$4,$5,$6,$7)
            RETURNING *`,
            [
                nombrecompleto,
                apellido,
                cedula,
                area,
                cargo,
                creadopor,
                fechaRegistroActual
            ]
        );
        res.status(201).json({
            mensaje:'1',
            colaborador: nuevoColaborador.rows[0]
        });
    }catch(err){
        console.error('Erro al crear colaborador',err);
        res.status(500).json({
            mensaje:'Erro al crear colaborador'
        });
    }
});




router.put('/editar/:id', async (req, res) => {

    const { id } = req.params;

    const {
        nombrecompleto,
        apellido,
        cedula,
        area,
        cargo
    } = req.body;

    // Validar campos obligatorios
    if (
        !nombrecompleto ||
        !apellido ||
        !cedula ||
        !area ||
        !cargo
    ) {
        return res.status(400).json({
            mensaje: 'Todos los datos son obligatorios'
        });
    }

    try {

        // Verificar que el colaborador exista
        const colaboradorExiste = await pool.query(
            'SELECT id FROM colaborador WHERE id = $1',
            [id]
        );

        if (colaboradorExiste.rowCount === 0) {
            return res.status(404).json({
                mensaje: 'Colaborador no encontrado'
            });
        }

        // Verificar que la cédula no pertenezca a otro colaborador
        const cedulaExiste = await pool.query(
            `SELECT id
             FROM colaborador
             WHERE cedula = $1
             AND id <> $2`,
            [cedula, id]
        );

        if (cedulaExiste.rowCount > 0) {
            return res.status(400).json({
                mensaje: 'La cédula ya está registrada por otro colaborador'
            });
        }

        // Actualizar colaborador
        const actualizado = await pool.query(
            `UPDATE colaborador
             SET
                nombrecompleto = $1,
                apellido = $2,
                cedula = $3,
                area = $4,
                cargo = $5
             WHERE id = $6
             RETURNING *`,
            [
                nombrecompleto,
                apellido,
                cedula,
                area,
                cargo,
                id
            ]
        );

        res.status(200).json({
            mensaje: 'Colaborador actualizado correctamente',
            colaborador: actualizado.rows[0]
        });

    } catch (error) {

        console.error('Error al actualizar colaborador:', error.message);

        res.status(500).json({
            mensaje: 'Error al actualizar el colaborador'
        });

    }

});



router.get('/verColaboradores', async(req,res) =>{
   try{
    const respuesta = await pool.query(`
        SELECT
        T0.id,
        T0.nombrecompleto,
        T0.apellido,
        T0.cedula,
        T1.nombre AS"nombre_Area",
        T0.cargo,
        T0.area AS "idArea"
        FROM colaborador T0
        INNER JOIN areas T1 ON T0.area = T1.id
        ORDER BY 5
        `)
    res.json(respuesta.rows);
   }catch(err){
    console.error('Error al obtener datos');
    res.status(500).json({
        mensaje:'Error al obtener datos'
    });

   }
})
module.exports = router;