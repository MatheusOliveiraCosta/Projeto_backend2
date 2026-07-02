const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ erro: 'Token não fornecido.' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = decoded;
    next();
  } catch {
    return res.status(401).json({ erro: 'Token inválido ou expirado.' });
  }
};

const authorize = (...tipos) => (req, res, next) => {
  
  console.log("PAYLOAD DO TOKEN:", req.usuario); 

  
  const tipoUsuario = String(req.usuario?.tipo).toLowerCase().trim();

  if (!tipos.includes(tipoUsuario)) {
    
    return res.status(403).json({ 
      erro: `Acesso negado.` 
    });
  }
  next();
};

module.exports = { authMiddleware, authorize };