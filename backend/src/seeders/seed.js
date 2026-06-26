require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, Usuario, Livro, Emprestimo } = require('../models');

async function seed() {
  try {
    await sequelize.sync({ force: true });
    console.log('Banco recriado.');

    // Usuários
    const senhaHash = await bcrypt.hash('123456', 10);
    const admin = await Usuario.create({
      nome: 'Administrador',
      email: 'admin@biblioteca.com',
      senha: senhaHash,
      tipo: 'administrador',
      cpf_ra: '000.000.000-00',
      telefone: '(11) 99999-0000',
      endereco: 'Rua Principal, 1',
    });
    const biblio = await Usuario.create({
      nome: 'Maria Bibliotecária',
      email: 'biblio@biblioteca.com',
      senha: senhaHash,
      tipo: 'bibliotecario',
      cpf_ra: '111.111.111-11',
      telefone: '(11) 99999-1111',
      endereco: 'Rua das Flores, 10',
    });
    const leitor1 = await Usuario.create({
      nome: 'João Leitor',
      email: 'joao@email.com',
      senha: senhaHash,
      tipo: 'leitor',
      cpf_ra: 'RA-2024001',
      telefone: '(11) 98888-1111',
      endereco: 'Av. dos Estudantes, 100',
    });
    const leitor2 = await Usuario.create({
      nome: 'Ana Leitora',
      email: 'ana@email.com',
      senha: senhaHash,
      tipo: 'leitor',
      cpf_ra: 'RA-2024002',
      telefone: '(11) 98888-2222',
      endereco: 'Av. dos Estudantes, 200',
    });

    // Livros
    const livros = await Livro.bulkCreate([
      { titulo: 'Clean Code', autor: 'Robert C. Martin', editora: 'Prentice Hall', ano_publicacao: 2008, categoria: 'Programação', isbn: '978-0132350884', quantidade_total: 3, quantidade_disponivel: 3 },
      { titulo: 'O Senhor dos Anéis', autor: 'J.R.R. Tolkien', editora: 'HarperCollins', ano_publicacao: 1954, categoria: 'Fantasia', isbn: '978-8533615373', quantidade_total: 2, quantidade_disponivel: 2 },
      { titulo: 'Design Patterns', autor: 'Gang of Four', editora: 'Addison-Wesley', ano_publicacao: 1994, categoria: 'Programação', isbn: '978-0201633610', quantidade_total: 2, quantidade_disponivel: 2 },
      { titulo: 'Dom Casmurro', autor: 'Machado de Assis', editora: 'Penguin', ano_publicacao: 1899, categoria: 'Literatura Brasileira', isbn: '978-8520926113', quantidade_total: 4, quantidade_disponivel: 4 },
      { titulo: 'The Pragmatic Programmer', autor: 'Andrew Hunt', editora: 'Addison-Wesley', ano_publicacao: 1999, categoria: 'Programação', isbn: '978-0135957059', quantidade_total: 2, quantidade_disponivel: 1 },
    ]);

    // Empréstimo de exemplo
    await Emprestimo.create({
      usuario_id: leitor1.id,
      livro_id: livros[4].id,
      data_emprestimo: new Date().toISOString().split('T')[0],
      data_prevista_devolucao: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'em_aberto',
    });

    console.log('✅ Seed concluído!');
    console.log('Contas criadas (senha: 123456):');
    console.log('  admin@biblioteca.com   → Administrador');
    console.log('  biblio@biblioteca.com  → Bibliotecário');
    console.log('  joao@email.com         → Leitor');
    console.log('  ana@email.com          → Leitor');
    process.exit(0);
  } catch (err) {
    console.error('Erro no seed:', err);
    process.exit(1);
  }
}

seed();
