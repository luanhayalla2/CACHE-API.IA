const express = require('express');
const app = express();
const routes = require('./routes');

// Middleware de log simples
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);
    next();
});

app.use(express.json());
app.use('/cache', routes);

// Middleware para rotas não encontradas
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint não encontrado. Tente /cache ou /cache/produto/:id' });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`[Servidor] Online e rodando na porta ${PORT}`);
    console.log(`[Servidor] Acesse: http://localhost:${PORT}/cache/sua-chave`);
});
