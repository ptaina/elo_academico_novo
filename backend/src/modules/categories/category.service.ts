import { CategoryRepository } from './category.repository';
import { CategoryAttributes } from './category.model';
import { AppError } from '../../shared/AppError';
import { isNotEmpty } from '../../utils/validators';
import logger from '../../utils/logger';

// SOLID - SRP: service só tem responsabilidade de aplicar regras de negócio
// SOLID - DIP: recebe o repository pelo construtor (injeção de dependência)

export class CategoryService {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  async findAll(): Promise<CategoryAttributes[]> {
    return await this.categoryRepository.findAll();
  }

  async create(data: { name: string }): Promise<CategoryAttributes> {
    if (!isNotEmpty(data.name)) throw new AppError('Nome da categoria é obrigatório', 400);

    const exists = await this.categoryRepository.findByName(data.name.trim());
    if (exists) throw new AppError('Já existe uma categoria com este nome', 409);

    const category = await this.categoryRepository.create({
      name: data.name.trim(),
    });

    logger.info(`Nova categoria criada: ${category.name}`);
    return category;
  }

  async delete(id: number): Promise<void> {
    const category = await this.categoryRepository.findById(id);
    if (!category) throw new AppError('Categoria não encontrada', 404);

    await this.categoryRepository.delete(id);
    logger.info(`Categoria removida: ID ${id}`);
  }
}