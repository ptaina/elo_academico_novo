import { Request, Response } from 'express';
import { UserService } from './user.service';
import { UserRepository } from './user.repository';
import { AppError } from '../../shared/AppError';

// SOLID - SRP: controller só tem responsabilidade de lidar com req/res HTTP

const userRepository = new UserRepository();
const userService = new UserService(userRepository);

export class UserController {

  async register(req: Request, res: Response): Promise<void> {
    try {
      const user = await userService.registerContributor(req.body);
      res.status(201).json({
        message: 'Contribuidor cadastrado com sucesso!',
        user,
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ message: error.message });
        return;
      }
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  }

  async findAll(req: Request, res: Response): Promise<void> {
    try {
      const users = await userService.findAllUsers();
      res.status(200).json(users);
    } catch (error) {
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  }

  async blockUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await userService.blockUser(Number(id));
      res.status(200).json({ message: 'Usuário bloqueado com sucesso' });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ message: error.message });
        return;
      }
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;
      const { token, user } = await userService.login(email, password);
      res.status(200).json({ message: 'Login realizado com sucesso!', token, user });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ message: error.message });
        return;
      }
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  }

  async me(req: Request, res: Response): Promise<void> {
    try {
      const user = await userService.findById(req.user!.id);
      if (!user) {
        res.status(404).json({ message: 'Usuário não encontrado' });
        return;
      }
      res.status(200).json(user);
    } catch (error) {
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  }

async deleteMe(req: Request, res: Response): Promise<void> {
  try {
    // id vem do token JWT decodificado pelo authMiddleware
    const id = req.user!.id;
    await userService.deleteUser(id);
    res.status(200).json({ message: 'Usuário removido com sucesso' });
  } catch (error) {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({ message: error.message });
      return;
    }
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
}
}