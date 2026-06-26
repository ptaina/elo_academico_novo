import dotenv from 'dotenv';
dotenv.config();
import './config/env';
import app from './app';
import { connectDatabase } from './config/database';
import User from './modules/users/user.model';
import Magazine from './modules/magazines/magazine.model';
import Suggestion from './modules/suggestions/suggestion.model';
import Category from './modules/categories/category.model';

const PORT = process.env.PORT || '3001';

const startServer = async (): Promise<void> => {
  // SOLID - SRP: server.ts só tem responsabilidade de iniciar o servidor
  await connectDatabase();

  await User.sync({ alter: true });
  await Magazine.sync({ alter: true });
  await Suggestion.sync({ alter: true });
  await Category.sync({ alter: true });
  console.log('Tabelas sincronizadas com o banco de dados.');

  app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
  });
};

startServer();