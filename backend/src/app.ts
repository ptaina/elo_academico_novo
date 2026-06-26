import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import dotenv from 'dotenv';
import userRoutes from './modules/users/user.routes';
import magazineRoutes from './modules/magazines/magazine.routes';
import suggestionRoutes from './modules/suggestions/suggestion.routes';
import categoryRoutes from './modules/categories/category.routes';

dotenv.config();

const app = express();

// helmet adiciona headers de segurança HTTP
app.use(helmet());

// cors permite que o frontend React chame a API
app.use(cors());

// Permite que o Express leia JSON no corpo das requisições
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', message: 'API do Elo Acadêmico está rodando 🚀' });
});

// SOLID - SRP: app.ts só tem responsabilidade de configurar middlewares e rotas globais
app.use('/api/users', userRoutes);
app.use('/api/magazines', magazineRoutes);
app.use('/api/suggestions', suggestionRoutes);
app.use('/api/categories', categoryRoutes);

export default app;