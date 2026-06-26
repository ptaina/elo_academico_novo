import { Request, Response } from 'express';
import { CategoryService } from './category.service';
import { CategoryRepository } from './category.repository';
import { AppError } from '../../shared/AppError';

// SOLID - SRP: controller só tem responsabilidade de lidar com req/res HTTP

const categoryRepository = new CategoryRepository();
const categoryService = new CategoryService(categoryRepository);

export class CategoryController {

  async findAll(req: Request, res: Response): Promise<void> {
    try {
      const categories = await categoryService.findAll();
      res.status(200).json(categories);
    } catch (error) {
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  }

  async create(req: Request, res: Response): Promise<void> {
    try {
      const category = await categoryService.create(req.body);
      res.status(201).json({ message: 'Categoria criada com sucesso!', category });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ message: error.message });
        return;
      }
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  }

  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await categoryService.delete(Number(id));
      res.status(200).json({ message: 'Categoria removida com sucesso' });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ message: error.message });
        return;
      }
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  }
}