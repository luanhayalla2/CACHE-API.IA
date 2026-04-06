const { createClient } = require('redis');

const client = createClient();

client.on('error', (err) => {
    // Apenas loga o erro e evita que o processo do Node caia
    console.error('[Redis] Erro Crítico:', err.message);
});

client.on('connect', () => {
    console.log('[Redis] Tentando conectar...');
});

client.on('ready', () => {
    console.log('[Redis] Servidor está pronto e conectado!');
});

(async () => {
    try {
        await client.connect();
    } catch (err) {
        console.error('[Redis] Falha na conexão inicial:', err.message);
    }
})();

module.exports = client;
