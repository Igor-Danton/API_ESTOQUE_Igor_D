const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const caminho = path.resolve(__dirname, '../data/produtos.json');

console.log('📁 Caminho do arquivo JSON:', caminho);


const lerProdutos = () => {
  try {
    const dir = path.dirname(caminho);
    if (!fs.existsSync(dir)) {
      console.log('📂 Criando diretório data/...');
      fs.mkdirSync(dir, { recursive: true });
    }


    if (!fs.existsSync(caminho)) {
      console.log('📄 Arquivo produtos.json não existe. Criando...');
      fs.writeFileSync(caminho, '[]', 'utf-8');
      return [];
    }


    const data = fs.readFileSync(caminho, 'utf-8');
    
    if (!data.trim()) {
      console.log('⚠️  Arquivo vazio, retornando array vazio');
      fs.writeFileSync(caminho, '[]', 'utf-8');
      return [];
    }

    const produtos = JSON.parse(data);
    
    if (!Array.isArray(produtos)) {
      console.log('⚠️  JSON não é um array, resetando...');
      fs.writeFileSync(caminho, '[]', 'utf-8');
      return [];
    }

    return produtos;
    
  } catch (err) {
    console.error('❌ ERRO em lerProdutos():');
    console.error('   Tipo:', err.name);
    console.error('   Mensagem:', err.message);
    console.error('   Stack:', err.stack);
    
    return [];
  }
};

const salvarProdutos = (dados) => {
  try {
    fs.writeFileSync(caminho, JSON.stringify(dados, null, 2), 'utf-8');
    console.log('✅ Produtos salvos com sucesso');
  } catch (err) {
    console.error('❌ ERRO ao salvar produtos:', err.message);
    throw err;
  }
};

router.get('/', (req, res) => {
  console.log('📥 GET /produtos');
  try {
    const produtos = lerProdutos();
    console.log('✅ Retornando', produtos.length, 'produtos');
    res.json(produtos);
  } catch (err) {
    console.error('❌ ERRO na rota GET /produtos:');
    console.error('   Mensagem:', err.message);
    console.error('   Stack:', err.stack);
    res.status(500).json({ erro: 'Erro ao ler os produtos.', detalhes: err.message });
  }
});

router.get('/:id', (req, res) => {
  console.log('📥 GET /produtos/' + req.params.id);
  try {
    const produtos = lerProdutos();
    const produto = produtos.find(p => p.id === Number(req.params.id));
    
    if (!produto) {
      console.log('⚠️  Produto não encontrado');
      return res.status(404).json({ erro: 'Produto não encontrado.' });
    }
    
    console.log('✅ Produto encontrado:', produto.nome);
    res.json(produto);
  } catch (err) {
    console.error('❌ ERRO na rota GET /produtos/:id:', err.message);
    res.status(500).json({ erro: 'Erro interno.', detalhes: err.message });
  }
});

router.post('/', (req, res) => {
  console.log('📥 POST /produtos');
  console.log('   Body:', req.body);
  
  try {
    const { nome, descricao, preco, quantidade, categoria } = req.body;
    
    if (!nome || preco === undefined) {
      console.log('⚠️  Validação falhou: nome ou preco ausente');
      return res.status(400).json({ erro: 'nome e preco são obrigatórios.' });
    }
    
    if (typeof preco !== 'number' || preco <= 0) {
      console.log('⚠️  Validação falhou: preco inválido');
      return res.status(400).json({ erro: 'preco deve ser maior que zero.' });
    }
    
    if (quantidade !== undefined && (!Number.isInteger(quantidade) || quantidade < 0)) {
      console.log('⚠️  Validação falhou: quantidade inválida');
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
    
    console.log('✅ Produto criado:', novoProduto);
    res.status(201).json(novoProduto);
  } catch (err) {
    console.error('❌ ERRO na rota POST /produtos:', err.message);
    res.status(500).json({ erro: 'Erro ao criar produto.', detalhes: err.message });
  }
});

router.put('/:id', (req, res) => {
  console.log('📥 PUT /produtos/' + req.params.id);
  console.log('   Body:', req.body);
  
  try {
    const produtos = lerProdutos();
    const index = produtos.findIndex(p => p.id === Number(req.params.id));
    
    if (index === -1) {
      console.log('⚠️  Produto não encontrado');
      return res.status(404).json({ erro: 'Produto não encontrado.' });
    }
    
    const { preco, quantidade } = req.body;
    
    if (preco !== undefined && (typeof preco !== 'number' || preco <= 0)) {
      console.log('⚠️  Validação falhou: preco inválido');
      return res.status(400).json({ erro: 'preco deve ser maior que zero.' });
    }
    
    if (quantidade !== undefined && (!Number.isInteger(quantidade) || quantidade < 0)) {
      console.log('⚠️  Validação falhou: quantidade inválida');
      return res.status(400).json({ erro: 'quantidade deve ser inteiro >= 0.' });
    }
    
    produtos[index] = {
      ...produtos[index],
      ...req.body,
      id: produtos[index].id 
    };
    
    salvarProdutos(produtos);
    
    console.log('✅ Produto atualizado:', produtos[index]);
    res.json(produtos[index]);
  } catch (err) {
    console.error('❌ ERRO na rota PUT /produtos/:id:', err.message);
    res.status(500).json({ erro: 'Erro ao atualizar produto.', detalhes: err.message });
  }
});

router.delete('/:id', (req, res) => {
  console.log('📥 DELETE /produtos/' + req.params.id);
  
  try {
    const produtos = lerProdutos();
    const index = produtos.findIndex(p => p.id === Number(req.params.id));
    
    if (index === -1) {
      console.log('⚠️  Produto não encontrado');
      return res.status(404).json({ erro: 'Produto não encontrado.' });
    }
    
    const produtoRemovido = produtos[index];
    produtos.splice(index, 1);
    salvarProdutos(produtos);
    
    console.log('✅ Produto removido:', produtoRemovido.nome);
    res.json({ mensagem: 'Produto removido com sucesso.' });
  } catch (err) {
    console.error('❌ ERRO na rota DELETE /produtos/:id:', err.message);

    res.status(500).json({ erro: 'Erro ao remover produto.', detalhes: err.message });
  }
});

module.exports = router;