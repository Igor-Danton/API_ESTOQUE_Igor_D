console.log(caminho);
const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// Caminho absoluto do JSON
const caminho = path.resolve(__dirname, '../data/produtos.json');

// Funções auxiliares
const lerProdutos = () => {
  const data = fs.readFileSync(caminho, 'utf-8');
  return JSON.parse(data);
};

const salvarProdutos = (dados) => {
  fs.writeFileSync(caminho, JSON.stringify(dados, null, 2));
};

// ■■■ GET /produtos ■■■
router.get('/', (req, res) => {
  try {
    const produtos = lerProdutos();
    res.json(produtos);
  } catch (err) {
    console.error('ERRO REAL:', err);
    res.status(500).json({ erro: 'Erro ao ler os produtos.' });
  }
});

// ■■■ GET /produtos/:id ■■■
router.get('/:id', (req, res) => {
  try {
    const produtos = lerProdutos();
    const produto = produtos.find(p => p.id === Number(req.params.id));

    if (!produto) {
      return res.status(404).json({ erro: 'Produto não encontrado.' });
    }

    res.json(produto);
  } catch (err) {
    res.status(500).json({ erro: 'Erro interno.' });
  }
});

// ■■■ POST /produtos ■■■
router.post('/', (req, res) => {
  try {
    const { nome, descricao, preco, quantidade, categoria } = req.body;

    if (!nome || preco === undefined) {
      return res.status(400).json({ erro: 'nome e preco são obrigatórios.' });
    }

    if (typeof preco !== 'number' || preco <= 0) {
      return res.status(400).json({ erro: 'preco deve ser maior que zero.' });
    }

    if (quantidade !== undefined && (!Number.isInteger(quantidade) || quantidade < 0)) {
      return res.status(400).json({ erro: 'quantidade deve ser inteiro >= 0.' });
    }

    const produtos = lerProdutos();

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

    res.status(201).json(novoProduto);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao criar produto.' });
  }
});

// ■■■ PUT /produtos/:id ■■■
router.put('/:id', (req, res) => {
  try {
    const produtos = lerProdutos();
    const index = produtos.findIndex(p => p.id === Number(req.params.id));

    if (index === -1) {
      return res.status(404).json({ erro: 'Produto não encontrado.' });
    }

    const { preco, quantidade } = req.body;

    if (preco !== undefined && (typeof preco !== 'number' || preco <= 0)) {
      return res.status(400).json({ erro: 'preco deve ser maior que zero.' });
    }

    if (quantidade !== undefined && (!Number.isInteger(quantidade) || quantidade < 0)) {
      return res.status(400).json({ erro: 'quantidade deve ser inteiro >= 0.' });
    }

    produtos[index] = {
      ...produtos[index],
      ...req.body,
      id: produtos[index].id
    };

    salvarProdutos(produtos);

    res.json(produtos[index]);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao atualizar produto.' });
  }
});

// ■■■ DELETE /produtos/:id ■■■
router.delete('/:id', (req, res) => {
  try {
    const produtos = lerProdutos();
    const index = produtos.findIndex(p => p.id === Number(req.params.id));

    if (index === -1) {
      return res.status(404).json({ erro: 'Produto não encontrado.' });
    }

    produtos.splice(index, 1);
    salvarProdutos(produtos);

    res.json({ mensagem: 'Produto removido com sucesso.' });
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao remover produto.' });
  }
});

module.exports = router;