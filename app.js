const express = require('express');

const app = express();

// Middleware para JSON
app.use(express.json());

// Importa suas rotas
const produtosRoutes = require('./routes/produtos');

// Usa as rotas
app.use('/produtos', produtosRoutes);

// Rota teste
app.get('/', (req, res) => {
  res.send('API rodando 🚀');
});

// Sobe o servidor
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});