// Importa o Express para criar o servidor HTTP
const express = require('express');
// Importa as rotas de produtos (definidas em routes/produtos.js)
const produtosRoutes = require('./routes/produtos');
// Cria a instância do servidor Express
const app = express();
// Middleware para interpretar JSON no corpo das requisições
// Sem isso, req.body fica undefined no POST e PUT
app.use(express.json());
// Registra todas as rotas que começam com /produtos
app.use('/produtos', produtosRoutes);
// Define a porta onde o servidor vai rodar
const PORT = 3000;
app.listen(PORT, () => {
console.log(`Servidor rodando em http://localhost:${PORT}`);
});
