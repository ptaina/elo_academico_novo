import { MagazineRepository, SearchFilters } from './magazine.repository';
import { MagazineAttributes, QualisClassification } from './magazine.model';
import { CategoryRepository } from '../categories/category.repository';
import { AppError } from '../../shared/AppError';
import { isValidISSN, isNotEmpty } from '../../utils/validators';
import logger from '../../utils/logger';

// SOLID - SRP: service só tem responsabilidade de aplicar regras de negócio
// SOLID - DIP: recebe os repositories pelo construtor (injeção de dependência)
// Isso permite substituir os repositories por mocks nos testes

export class MagazineService {
  constructor(
    private readonly magazineRepository: MagazineRepository,
    private readonly categoryRepository: CategoryRepository,
  ) {}

  async create(data: {
    name: string;
    issn: string;
    officialLink: string;
    knowledgeArea: string;
    qualis: QualisClassification;
    hasFee: boolean;
    description?: string;
  }): Promise<MagazineAttributes> {

    if (!isNotEmpty(data.name)) throw new AppError('Nome da revista é obrigatório', 400);
    if (!isNotEmpty(data.issn)) throw new AppError('ISSN é obrigatório', 400);
    if (!isNotEmpty(data.officialLink)) throw new AppError('Link oficial é obrigatório', 400);
    if (!isNotEmpty(data.knowledgeArea)) throw new AppError('Área do conhecimento é obrigatória', 400);

    if (!isValidISSN(data.issn)) throw new AppError('ISSN inválido', 400);

    // Valida que a área do conhecimento existe na tabela de categorias
    // Garante que knowledgeArea sempre corresponde a uma categoria cadastrada pelo admin
    const categoriaExiste = await this.categoryRepository.findByName(data.knowledgeArea.trim());
    if (!categoriaExiste) {
      throw new AppError('Área do conhecimento inválida. Selecione uma área cadastrada.', 400);
    }

    const issnExists = await this.magazineRepository.findByISSN(data.issn.toUpperCase());
    if (issnExists) throw new AppError('Já existe uma revista cadastrada com este ISSN', 409);

    const magazine = await this.magazineRepository.create({
      name:          data.name.trim(),
      issn:          data.issn.toUpperCase(),
      officialLink:  data.officialLink.trim(),
      knowledgeArea: data.knowledgeArea.trim(),
      qualis:        data.qualis,
      hasFee:        data.hasFee,
      description:   data.description?.trim() || null,
    });

    logger.info(`Nova revista cadastrada: ${magazine.name} | ISSN: ${magazine.issn} | Qualis: ${magazine.qualis}`);

    return magazine.toJSON();
  }

  async search(filters: SearchFilters): Promise<MagazineAttributes[]> {
    const magazines = await this.magazineRepository.findWithFilters(filters);
    return magazines.map(m => m.toJSON());
  }

  async findById(id: number): Promise<MagazineAttributes> {
    const magazine = await this.magazineRepository.findById(id);
    if (!magazine || !magazine.isActive) throw new AppError('Revista não encontrada', 404);
    return magazine.toJSON();
  }

  async update(id: number, data: Partial<MagazineAttributes>): Promise<void> {
    const magazine = await this.magazineRepository.findById(id);
    if (!magazine || !magazine.isActive) throw new AppError('Revista não encontrada', 404);

    if (data.issn) {
      if (!isValidISSN(data.issn)) throw new AppError('ISSN inválido', 400);

      const issnExists = await this.magazineRepository.findByISSN(data.issn.toUpperCase());
      if (issnExists && issnExists.id !== id) {
        throw new AppError('Já existe uma revista cadastrada com este ISSN', 409);
      }

      data.issn = data.issn.toUpperCase();
    }

    // Se o knowledgeArea estiver sendo atualizado, valida contra a tabela de categorias
    if (data.knowledgeArea !== undefined) {
      if (!isNotEmpty(data.knowledgeArea)) {
        throw new AppError('Área do conhecimento não pode ficar em branco', 400);
      }
      const categoriaExiste = await this.categoryRepository.findByName(data.knowledgeArea.trim());
      if (!categoriaExiste) {
        throw new AppError('Área do conhecimento inválida. Selecione uma área cadastrada.', 400);
      }
    }

    await this.magazineRepository.update(id, data);
    logger.info(`Revista atualizada: ID ${id} | Nome: ${magazine.name}`);
  }

  async delete(id: number): Promise<void> {
    const magazine = await this.magazineRepository.findById(id);
    if (!magazine || !magazine.isActive) throw new AppError('Revista não encontrada', 404);

    await this.magazineRepository.softDelete(id);
    logger.info(`Revista desativada: ID ${id} | Nome: ${magazine.name}`);
  }
}
