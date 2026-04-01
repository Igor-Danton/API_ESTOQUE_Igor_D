const express = require('express');
const fs = require('fs'); // Módulo nativo do Node para ler/escrever arquivos
const path = require('path'); // Módulo nativo para montar caminhos de arquivo
const router = express.Router();
// Caminho absoluto para o arquivo de dados
const DB = path.join(__dirname, './data/produtos.json');
// Funções auxiliares para leitura e escrita no JSON
const lerProdutos = () => JSON.parse(fs.readFileSync(DB, 'utf-8'));
const salvarProdutos = (dados) =>
fs.writeFileSync(DB, JSON.stringify(dados, null, 2));
// ■■■ GET /produtos ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
// Retorna todos os produtos do estoque
router.get('/', (req, res) => {
try {
const produtos = lerProdutos();
res.json(produtos); // Status 200 implícito
} catch (err) {
res.status(500).json({ erro: 'Erro ao ler os produtos.' });
}
});
// ■■■ GET /produtos/:id ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
// Busca um produto pelo ID
router.get('/:id', (req, res) => {
try {
const produtos = lerProdutos();
const produto = produtos.find(p => p.id === Number(req.params.id));
if (!produto)
return res.status(404).json({ erro: 'Produto não encontrado.' });
res.json(produto);
} catch (err) {
res.status(500).json({ erro: 'Erro interno.' });
}
});
// ■■■ POST /produtos ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
// Cadastra um novo produto
router.post('/', (req, res) => {
try {
const { nome, descricao, preco, quantidade, categoria } = req.body;
// Validações obrigatórias
if (!nome || !preco)
return res.status(400).json({ erro: 'nome e preco são obrigatórios.' });
if (typeof preco !== 'number' || preco <= 0)
return res.status(400).json({ erro: 'preco deve ser um número maior que zero.' });
if (quantidade !== undefined && (!Number.isInteger(quantidade) || quantidade < 0))
return res.status(400).json({ erro: 'quantidade deve ser inteiro >= 0.' });
const produtos = lerProdutos();
// Gera ID automaticamente (maior ID atual + 1, ou 1 se vazio)
const novoId = produtos.length > 0
? Math.max(...produtos.map(p => p.id)) + 1
: 1;
const novoProduto = {
id: novoId,
nome,
descricao: descricao || '',
preco,
quantidade: quantidade ?? 0,
categoria: categoria || ''
};
produtos.push(novoProduto);
salvarProdutos(produtos);
res.status(201).json(novoProduto); // 201 = Created
} catch (err) {
res.status(500).json({ erro: 'Erro ao criar produto.' });
}
});
// ■■■ PUT /produtos/:id ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
// Atualiza campos de um produto existente
router.put('/:id', (req, res) => {
try {
const produtos = lerProdutos();
const index = produtos.findIndex(p => p.id === Number(req.params.id));
if (index === -1)
return res.status(404).json({ erro: 'Produto não encontrado.' });
const { preco, quantidade } = req.body;
// Validações opcionais para campos enviados
if (preco !== undefined && (typeof preco !== 'number' || preco <= 0))
return res.status(400).json({ erro: 'preco deve ser número > 0.' });
if (quantidade !== undefined && (!Number.isInteger(quantidade) || quantidade < 0))
return res.status(400).json({ erro: 'quantidade deve ser inteiro >= 0.' });
// Spread: mantém os campos antigos e sobrescreve apenas os enviados
produtos[index] = { ...produtos[index], ...req.body, id: produtos[index].id };
salvarProdutos(produtos);
res.json(produtos[index]);
} catch (err) {
res.status(500).json({ erro: 'Erro ao atualizar produto.' });
}
});
// ■■■ DELETE /produtos/:id ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
// Remove um produto do estoque
router.delete('/:id', (req, res) => {
try {
const produtos = lerProdutos();
const index = produtos.findIndex(p => p.id === Number(req.params.id));
if (index === -1)
return res.status(404).json({ erro: 'Produto não encontrado.' });
produtos.splice(index, 1); // Remove 1 elemento na posição 'index'
salvarProdutos(produtos);
res.json({ mensagem: 'Produto removido com sucesso.' });
} catch (err) {
res.status(500).json({ erro: 'Erro ao remover produto.' });
}
});
module.exports = router;