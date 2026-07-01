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
  // Vamos ver o que tem dentro do req.usuario no terminal
  console.log("PAYLOAD DO TOKEN:", req.usuario); 

  // O uso do ?. evita que o servidor quebre se req.usuario vier vazio
  const tipoUsuario = String(req.usuario?.tipo).toLowerCase().trim();

  if (!tipos.includes(tipoUsuario)) {
    // AQUI ESTÁ A MÁGICA: Vamos cuspir o erro na tela do React!
    return res.status(403).json({ 
      erro: `Acesso negado.` 
    });
  }
  next();
};

module.exports = { authMiddleware, authorize };