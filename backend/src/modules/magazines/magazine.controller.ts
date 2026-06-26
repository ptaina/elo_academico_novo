import { Request, Response } from 'express';
import { MagazineService } from './magazine.service';
import { MagazineRepository } from './magazine.repository';
import { CategoryRepository } from '../categories/category.repository';
import { AppError } from '../../shared/AppError';
import { QualisClassification } from './magazine.model';

// SOLID - SRP: controller só tem responsabilidade de lidar com req/res HTTP
// SOLID - DIP: MagazineService recebe ambos os repositories pelo construtor

const magazineRepository = new MagazineRepository();
const categoryRepository = new CategoryRepository();
const magazineService = new MagazineService(magazineRepository, categoryRepository);

export class MagazineController {

  async create(req: Request, res: Response): Promise<void> {
    try {
      const magazine = await magazineService.create(req.body);
      res.status(201).json({
        message: 'Revista cadastrada com sucesso!',
        magazine,
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ message: error.message });
        return;
      }
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  }

  async search(req: Request, res: Response): Promise<void> {
    try {
      const { search, qualis, hasFee, knowledgeArea } = req.query;

      const magazines = await magazineService.search({
        search:        search        as string | undefined,
        qualis:        qualis        as QualisClassification | undefined,
        hasFee:        hasFee !== undefined ? hasFee === 'true' : undefined,
        knowledgeArea: knowledgeArea as string | undefined,
      });

      res.status(200).json(magazines);
    } catch (error) {
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  }

  async findById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const magazine = await magazineService.findById(Number(id));
      res.status(200).json(magazine);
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
      await magazineService.update(Number(id), req.body);
      res.status(200).json({ message: 'Revista atualizada com sucesso!' });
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
      await magazineService.delete(Number(id));
      res.status(200).json({ message: 'Revista removida com sucesso!' });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ message: error.message });
        return;
      }
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  }
}
