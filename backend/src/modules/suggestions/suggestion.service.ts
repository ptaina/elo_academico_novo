import { SuggestionRepository } from './suggestion.repository';
import { MagazineRepository } from '../magazines/magazine.repository';
import { CategoryRepository } from '../categories/category.repository';
import { SuggestionAttributes, SuggestionStatus } from './suggestion.model';
import { QualisClassification } from '../magazines/magazine.model';
import { AppError } from '../../shared/AppError';
import { isValidISSN, isNotEmpty } from '../../utils/validators';
import logger from '../../utils/logger';

// SOLID - SRP: service só tem responsabilidade de aplicar regras de negócio
// SOLID - DIP: recebe os repositories pelo construtor (injeção de dependência)
// Isso permite substituir os repositories por mocks nos testes

export class SuggestionService {
  constructor(
    private readonly suggestionRepository: SuggestionRepository,
    private readonly magazineRepository: MagazineRepository,
    private readonly categoryRepository: CategoryRepository,
  ) {}

  // Contributor envia uma sugestão de revista para moderação
  async create(
    data: {
      name: string;
      issn: string;
      officialLink: string;
      knowledgeArea: string;
      qualis: QualisClassification;
      hasFee: boolean;
      description?: string;
    },
    contributorId: number
  ): Promise<SuggestionAttributes> {

    // Validação de campos obrigatórios em branco
    if (!isNotEmpty(data.name)) throw new AppError('Nome da revista é obrigatório', 400);
    if (!isNotEmpty(data.issn)) throw new AppError('ISSN é obrigatório', 400);
    if (!isNotEmpty(data.officialLink)) throw new AppError('Link oficial é obrigatório', 400);
    if (!isNotEmpty(data.knowledgeArea)) throw new AppError('Área do conhecimento é obrigatória', 400);

    // Validação matemática do ISSN
    if (!isValidISSN(data.issn)) throw new AppError('ISSN inválido', 400);

    // Valida que a área do conhecimento existe na tabela de categorias
    // Garante que o contributor só pode sugerir áreas cadastradas pelo admin
    const categoriaExiste = await this.categoryRepository.findByName(data.knowledgeArea.trim());
    if (!categoriaExiste) {
      throw new AppError('Área do conhecimento inválida. Selecione uma área cadastrada.', 400);
    }

    // Verifica se já existe uma revista com esse ISSN no diretório
    const magazineExists = await this.magazineRepository.findByISSN(data.issn.toUpperCase());
    if (magazineExists) throw new AppError('Já existe uma revista cadastrada com este ISSN', 409);

    const suggestion = await this.suggestionRepository.create({
      name:          data.name.trim(),
      issn:          data.issn.toUpperCase(),
      officialLink:  data.officialLink.trim(),
      knowledgeArea: data.knowledgeArea.trim(),
      qualis:        data.qualis,
      hasFee:        data.hasFee,
      // Descrição é opcional — se não enviada, salva null no banco
      description:   data.description ? data.description.trim() : null,
      contributorId,
      status:        SuggestionStatus.PENDING,
    });

    logger.info(`Nova sugestão recebida: ${suggestion.name} | ISSN: ${suggestion.issn} | Contributor ID: ${contributorId}`);

    return suggestion.toJSON();
  }

  // Admin edita apenas os campos que desejar corrigir na sugestão
  // Campos não enviados permanecem como o Contributor enviou originalmente
  async update(
    id: number,
    data: {
      name?: string;
      issn?: string;
      officialLink?: string;
      knowledgeArea?: string;
      qualis?: QualisClassification;
      hasFee?: boolean;
      description?: string | null;
    }
  ): Promise<void> {

    const suggestion = await this.suggestionRepository.findById(id);
    if (!suggestion) throw new AppError('Sugestão não encontrada', 404);

    // Apenas sugestões pendentes podem ser editadas
    if (suggestion.status !== SuggestionStatus.PENDING) {
      throw new AppError('Apenas sugestões pendentes podem ser editadas', 400);
    }

    const updatedData: Partial<SuggestionAttributes> = {};

    // typeof === 'string' garante que o campo foi enviado e é uma string válida
    // Campos não enviados são ignorados — permanecem como o Contributor enviou
    if (typeof data.name === 'string') {
      if (!isNotEmpty(data.name)) throw new AppError('Nome da revista não pode ficar em branco', 400);
      updatedData.name = data.name.trim();
    }

    if (typeof data.issn === 'string') {
      if (!isNotEmpty(data.issn)) throw new AppError('ISSN não pode ficar em branco', 400);
      if (!isValidISSN(data.issn)) throw new AppError('ISSN inválido', 400);
      updatedData.issn = data.issn.toUpperCase();
    }

    if (typeof data.officialLink === 'string') {
      if (!isNotEmpty(data.officialLink)) throw new AppError('Link oficial não pode ficar em branco', 400);
      updatedData.officialLink = data.officialLink.trim();
    }

    if (typeof data.knowledgeArea === 'string') {
      if (!isNotEmpty(data.knowledgeArea)) throw new AppError('Área do conhecimento não pode ficar em branco', 400);

      // Valida contra a tabela de categorias ao editar também
      const categoriaExiste = await this.categoryRepository.findByName(data.knowledgeArea.trim());
      if (!categoriaExiste) {
        throw new AppError('Área do conhecimento inválida. Selecione uma área cadastrada.', 400);
      }

      updatedData.knowledgeArea = data.knowledgeArea.trim();
    }

    if (typeof data.qualis === 'string') {
      updatedData.qualis = data.qualis;
    }

    if (typeof data.hasFee === 'boolean') {
      updatedData.hasFee = data.hasFee;
    }

    if (typeof data.description === 'string') {
      updatedData.description = data.description.trim() || null;
    }

    await this.suggestionRepository.update(id, updatedData);
    logger.info(`Sugestão editada pelo admin: ID ${id}`);
  }

  async findAllForAdmin(): Promise<SuggestionAttributes[]> {
    const suggestions = await this.suggestionRepository.findAll();
    return suggestions.map(s => s.toJSON());
  }

  async findPending(): Promise<SuggestionAttributes[]> {
    const suggestions = await this.suggestionRepository.findPending();
    return suggestions.map(s => s.toJSON());
  }

  async findByContributor(contributorId: number): Promise<SuggestionAttributes[]> {
    const suggestions = await this.suggestionRepository.findByContributor(contributorId);
    return suggestions.map(s => s.toJSON());
  }

  // Admin aprova a sugestão — revista é criada automaticamente no diretório
  async approve(id: number): Promise<void> {
    const suggestion = await this.suggestionRepository.findById(id);
    if (!suggestion) throw new AppError('Sugestão não encontrada', 404);

    if (suggestion.status !== SuggestionStatus.PENDING) {
      throw new AppError('Apenas sugestões pendentes podem ser aprovadas', 400);
    }

    // Cria a revista no diretório com os dados da sugestão
    await this.magazineRepository.create({
      name:          suggestion.name,
      issn:          suggestion.issn,
      officialLink:  suggestion.officialLink,
      knowledgeArea: suggestion.knowledgeArea,
      qualis:        suggestion.qualis,
      hasFee:        suggestion.hasFee,
      description:   suggestion.description || null,
    });

    await this.suggestionRepository.updateStatus(id, SuggestionStatus.APPROVED);
    logger.info(`Sugestão aprovada: ID ${id} | Revista: ${suggestion.name} adicionada ao diretório`);
  }

  // Admin rejeita a sugestão — motivo da rejeição é obrigatório
  async reject(id: number, rejectionReason: string): Promise<void> {
    const suggestion = await this.suggestionRepository.findById(id);
    if (!suggestion) throw new AppError('Sugestão não encontrada', 404);

    if (suggestion.status !== SuggestionStatus.PENDING) {
      throw new AppError('Apenas sugestões pendentes podem ser rejeitadas', 400);
    }

    if (!isNotEmpty(rejectionReason)) {
      throw new AppError('Motivo da rejeição é obrigatório', 400);
    }

    await this.suggestionRepository.updateStatus(id, SuggestionStatus.REJECTED, rejectionReason);
    logger.info(`Sugestão rejeitada: ID ${id} | Motivo: ${rejectionReason}`);
  }
}
