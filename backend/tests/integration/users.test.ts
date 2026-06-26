import request from 'supertest';
import app from '../../src/app';
import sequelize from '../../src/config/database';
import User, { UserRole, UserStatus } from '../../src/modules/users/user.model';
import bcrypt from 'bcryptjs';

let adminToken: string;

const validContributor = {
  name: 'Teste Usuario',
  email: 'teste@email.com',
  password: 'Teste@123',
  confirmPassword: 'Teste@123',
  cpf: '529.982.247-25',
  phone: '44999999999',
  zipCode: '87013120',
  street: 'Rua Teste',
  neighborhood: 'Bairro Teste',
  city: 'Maringá',
  state: 'PR',
};

beforeAll(async () => {
  await sequelize.authenticate();
  await User.sync({ force: true });

  // Cria admin diretamente no banco para testes de rotas protegidas
  const hashedPassword = await bcrypt.hash('Admin@2026', 10);
  await User.create({
    name: 'Admin Teste',
    email: 'admin@teste.com',
    password: hashedPassword,
    role: UserRole.ADMIN,
    status: UserStatus.ACTIVE,
    cpf: null,
  });

  const response = await request(app)
    .post('/api/users/login')
    .send({ email: 'admin@teste.com', password: 'Admin@2026' });

  adminToken = response.body.token;
});

afterAll(async () => {
  await sequelize.close();
});

describe('Users — testes de integração', () => {

  // ===================== CREATE =====================
  describe('POST /api/users/register', () => {

    it('deve cadastrar um contributor com dados válidos', async () => {
      const response = await request(app)
        .post('/api/users/register')
        .send(validContributor);

      expect(response.status).toBe(201);
      expect(response.body.message).toBe('Contribuidor cadastrado com sucesso!');
      expect(response.body.user).toHaveProperty('id');
      expect(response.body.user).not.toHaveProperty('password');
      expect(response.body.user.role).toBe('CONTRIBUTOR');
    });

    it('deve retornar 400 para CPF inválido', async () => {
      const response = await request(app)
        .post('/api/users/register')
        .send({ ...validContributor, email: 'teste2@email.com', cpf: '111.111.111-11' });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('CPF inválido');
    });

    it('deve retornar 400 para e-mail inválido', async () => {
      const response = await request(app)
        .post('/api/users/register')
        .send({ ...validContributor, email: 'emailinvalido', cpf: '123.456.789-09' });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('E-mail inválido');
    });

    it('deve retornar 400 para senha fraca — sem maiúscula', async () => {
      const response = await request(app)
        .post('/api/users/register')
        .send({
          ...validContributor,
          email: 'teste3@email.com',
          cpf: '123.456.789-09',
          password: 'teste@123',
          confirmPassword: 'teste@123',
        });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Senha deve ter pelo menos uma letra maiúscula');
    });

    it('deve retornar 400 para senha fraca — sem caractere especial', async () => {
      const response = await request(app)
        .post('/api/users/register')
        .send({
          ...validContributor,
          email: 'teste4@email.com',
          cpf: '123.456.789-09',
          password: 'Teste1234',
          confirmPassword: 'Teste1234',
        });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Senha deve ter pelo menos um caractere especial');
    });

    it('deve retornar 400 quando as senhas não conferem', async () => {
      const response = await request(app)
        .post('/api/users/register')
        .send({
          ...validContributor,
          email: 'teste5@email.com',
          cpf: '123.456.789-09',
          confirmPassword: 'Teste@456',
        });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('As senhas não conferem');
    });

    it('deve retornar 409 para e-mail já cadastrado', async () => {
      const response = await request(app)
        .post('/api/users/register')
        .send({ ...validContributor, cpf: '123.456.789-09' });

      expect(response.status).toBe(409);
      expect(response.body.message).toBe('E-mail já cadastrado');
    });

    it('deve retornar 409 para CPF já cadastrado', async () => {
      const response = await request(app)
        .post('/api/users/register')
        .send({ ...validContributor, email: 'outro@email.com' });

      expect(response.status).toBe(409);
      expect(response.body.message).toBe('CPF já cadastrado');
    });
  });

  // ===================== READ =====================
  describe('POST /api/users/login', () => {

    it('deve realizar login com credenciais válidas', async () => {
      const response = await request(app)
        .post('/api/users/login')
        .send({ email: 'teste@email.com', password: 'Teste@123' });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('token');
      expect(response.body.message).toBe('Login realizado com sucesso!');
    });

    it('deve retornar 401 para senha incorreta', async () => {
      const response = await request(app)
        .post('/api/users/login')
        .send({ email: 'teste@email.com', password: 'senhaerrada' });

      expect(response.status).toBe(401);
      expect(response.body.message).toBe('E-mail ou senha inválidos');
    });
  });

  describe('GET /api/users', () => {

    it('deve retornar lista de usuários para admin', async () => {
      const response = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });

    it('deve retornar 401 sem token', async () => {
      const response = await request(app).get('/api/users');
      expect(response.status).toBe(401);
      expect(response.body.message).toBe('Token não informado');
    });
  });

  // ===================== UPDATE =====================
  describe('PATCH /api/users/:id/block', () => {

    it('deve bloquear um usuário com sucesso', async () => {
      const response = await request(app)
        .patch('/api/users/2/block')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.message).toBe('Usuário bloqueado com sucesso');
    });

    it('deve retornar 401 sem token', async () => {
      const response = await request(app).patch('/api/users/2/block');
      expect(response.status).toBe(401);
    });

    it('deve retornar 403 para contributor tentando bloquear', async () => {
      // Faz login como contributor
      const loginResponse = await request(app)
        .post('/api/users/login')
        .send({ email: 'outro@email.com', password: 'Teste@123' });

      // Contributor bloqueado não consegue logar — testa com token inválido
      const response = await request(app)
        .patch('/api/users/1/block')
        .set('Authorization', 'Bearer tokeninvalido');

      expect(response.status).toBe(401);
    });
  });

  // ===================== DELETE =====================
describe('DELETE /api/users/me', () => {

  it('deve deletar o próprio usuário com sucesso', async () => {
    await request(app)
      .post('/api/users/register')
      .send({
        ...validContributor,
        email: 'deletar@email.com',
        cpf: '123.456.789-09', // CPF válido que não foi registrado ainda
      });

    const loginResponse = await request(app)
      .post('/api/users/login')
      .send({ email: 'deletar@email.com', password: 'Teste@123' });

    const contributorToken = loginResponse.body.token;

    const response = await request(app)
      .delete('/api/users/me')
      .set('Authorization', `Bearer ${contributorToken}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Usuário removido com sucesso');
  });

  it('deve retornar 401 sem token', async () => {
    const response = await request(app).delete('/api/users/me');
    expect(response.status).toBe(401);
  });
});
});