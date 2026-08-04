const jwt = require('jsonwebtoken');

/**
 * Verifica el JWT si viene en el header Authorization.
 * No es obligatorio: si no hay token, req.user queda undefined
 * (permite trámites de "Público en General" sin sesión).
 */
function verificarTokenOpcional(req, res, next) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.split(' ')[1];
    try {
      req.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      // token inválido/expirado: se ignora, sigue como público
    }
  }
  next();
}

/** Exige sesión válida */
function requiereAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No autenticado. Se requiere iniciar sesión.' });
  }
  const token = header.split(' ')[1];
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido o expirado.' });
  }
}

/** Exige uno de los roles indicados */
function requiereRol(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'No autenticado.' });
    if (!roles.includes(req.user.rol)) {
      return res.status(403).json({ error: 'No tiene permisos para esta acción.' });
    }
    next();
  };
}

module.exports = { verificarTokenOpcional, requiereAuth, requiereRol };
