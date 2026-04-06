const express = require('express');
const router = express.Router();
const redisClient = require('./redisClient');

// Simulação de banco de dados
const fakeDatabase = async (id) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({ id, nome: `Produto ${id}`, preco: (Math.random() * 100).toFixed(2) });
        }, 500);
    });
};

// GET cache (Geral)
router.get('/:key', async (req, res) => {
  try {
    const { key } = req.params;
    const value = await redisClient.get(key);
    res.json({ key, value });
  } catch (err) {
    console.error(`[Router] Erro ao buscar chave "${key}":`, err.message);
    res.status(500).json({ error: 'Erro ao acessar o cache ou servidor Redis offline' });
  }
});

// POST cache (Geral) com TTL customizado
router.post('/', async (req, res) => {
  try {
    const { key, value, ttl } = req.body;

    if (!key || !value) {
      return res.status(400).json({ error: 'Key and Value are required' });
    }

    const setOptions = {};
    if (ttl) {
        setOptions.EX = parseInt(ttl); // Expiração em segundos
    }

    await redisClient.set(key, value, setOptions);
    res.json({ 
        message: 'Success', 
        key, 
        value, 
        ttl: ttl ? `${ttl}s` : 'sem expiração' 
    });
  } catch (err) {
    console.error(`[Router] Erro ao salvar chave no cache:`, err.message);
    res.status(500).json({ error: 'Erro ao salvar no cache' });
  }
});

// Exemplo Prático: Produto com Cache
router.get("/produto/:id", async (req, res) => {
    const { id } = req.params;
    const cacheKey = `produto:${id}`;

    try {
        // 1. Tentar buscar no cache
        const cachedData = await redisClient.get(cacheKey);

        if (cachedData) {
            console.log(`[Cache Hit] Retornando produto ${id} do cache`);
            return res.json(JSON.parse(cachedData));
        }

        // 2. Se não tiver no cache, buscar no banco
        console.log(`[Cache Miss] Buscando produto ${id} no banco simulado`);
        const produto = await fakeDatabase(id);

        // 3. Salvar no cache por 60 segundos por padrão
        await redisClient.set(cacheKey, JSON.stringify(produto), { EX: 60 });

        res.json(produto);
    } catch (err) {
        console.error(`[Router] Erro na rota de produto:`, err.message);
        res.status(500).json({ error: 'Erro ao processar requisição do produto' });
    }
});

// Exemplo Prático: Remover Produto do Cache (Invalidação)
router.delete("/produto/:id", async (req, res) => {
    const { id } = req.params;
    const cacheKey = `produto:${id}`;

    try {
        await redisClient.del(cacheKey);
        res.json({ message: "Produto removido do cache para garantir dados novos" });
    } catch (err) {
        res.status(500).json({ error: 'Erro ao invalidar o cache' });
    }
});

module.exports = router;
