import { Request, Response } from 'express';
import { SuggestionService } from './suggestion.service';
import { SuggestionRepository } from './suggestion.repository';
import { MagazineRepository } from '../magazines/magazine.repository';
import { CategoryRepository } from '../categories/category.repository';
import { AppError } from '../../shared/AppError';

// SOLID - SRP: controller só tem responsabilidade de lidar com req/res HTTP
// Não contém regra de negócio — apenas chama o service e formata a resposta
// SOLID - DIP: SuggestionService recebe todos os repositories pelo construtor

const suggestionRepository = new SuggestionRepository();
const magazineRepository   = new MagazineRepository();
const categoryRepository   = new CategoryRepository();
const suggestionService = new SuggestionService(
  suggestionRepository,
  magazineRepository,
  categoryRepository,
);

export class SuggestionController {

  async create(req: Request, res: Response): Promise<void> {
    try {
      const contributorId = req.user!.id;
      const suggestion = await suggestionService.create(req.body, contributorId);
      res.status(201).json({
        message: 'Sugestão enviada com sucesso! Aguarde a moderação.',
        suggestion,
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ message: error.message });
        return;
      }
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  }

  async update(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await suggestionService.update(Number(id), req.body);
      res.status(200).json({ message: 'Sugestão atualizada com sucesso!' });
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
      const suggestions = await suggestionService.findAllForAdmin();
      res.status(200).json(suggestions);
    } catch (error) {
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  }

  async findPending(req: Request, res: Response): Promise<void> {
    try {
      const suggestions = await suggestionService.findPending();
      res.status(200).json(suggestions);
    } catch (error) {
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  }

  async findMySuggestions(req: Request, res: Response): Promise<void> {
    try {
      const contributorId = req.user!.id;
      const suggestions = await suggestionService.findByContributor(contributorId);
      res.status(200).json(suggestions);
    } catch (error) {
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  }

  async approve(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await suggestionService.approve(Number(id));
      res.status(200).json({ message: 'Sugestão aprovada! Revista adicionada ao diretório.' });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ message: error.message });
        return;
      }
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  }

  async reject(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { rejectionReason } = req.body;
      await suggestionService.reject(Number(id), rejectionReason);
      res.status(200).json({ message: 'Sugestão rejeitada.' });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ message: error.message });
        return;
      }
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  }
}
