const express = require("express");
const redisClient = require("./redisCliente");

const router = express.Router();

// simular uma api externa
const fakeDatabase = async (id) => {
    console.log("Buscando no BANCO...");
    await new Promise(resolve => {
        setTimeout(() => {
            resolve({ id, nome: `Produto ${id}` });
        }, 2000);
    });
}

router.get("/produto/:id", async (req, res) => {
    const { id } = req.params;
    const cacheKey = `produto:${id}`;

    // 1. Tentar buscar no cache
    const cachedData = await redisClient.get(cacheKey);

    if (cachedData) {
        console.log("Retornando do CACHE!");
        return res.json(JSON.parse(cachedData));
    }

    // 2. Se não tiver no cache, buscar no banco
    const produto = await fakeDatabase(id);

    // 3. Salvar no cache por 60 segundos
    await redisClient.setEx(cacheKey, 60, JSON.stringify(produto));

    res.json(produto);
});

router.delete("/produto/:id", async (req, res) => {
    const { id } = req.params;
    const cacheKey = `produto:${id}`;

    await redisClient.del(cacheKey);

    res.json({ message: "Produto removido do cache" });
});









module.exports = router;