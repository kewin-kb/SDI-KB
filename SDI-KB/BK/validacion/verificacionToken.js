
const jwt = require('jsonwebtoken');

const verificarToken = (req, res, next) => {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            mensaje: 'Debes iniciar sesión para continuar.'
        });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            mensaje: 'Token no proporcionado.'
        });
    }

    if (!process.env.JWT_SECRET) {
        console.error('JWT_SECRET no está configurado.');
        return res.status(500).json({
            mensaje: 'Error interno de autenticación.'
        });
    }

    try {

        const decodificado = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.usuario = decodificado;

        next();

    } catch (error) {

        if (
            error.name === 'TokenExpiredError' ||
            error.name === 'JsonWebTokenError' ||
            error.name === 'NotBeforeError'
        ) {
            return res.status(401).json({
                mensaje: 'La sesión no es válida o ha expirado.'
            });
        }

        return res.status(500).json({
            mensaje: 'Error interno de autenticación.'
        });
    }
};

module.exports = verificarToken;
