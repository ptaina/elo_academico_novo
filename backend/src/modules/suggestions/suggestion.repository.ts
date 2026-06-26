import Suggestion, { SuggestionAttributes, SuggestionStatus } from './suggestion.model';

// SOLID - SRP: repository só tem responsabilidade de acessar o banco
// SOLID - DIP: o service depende desta classe, não do Sequelize diretamente

export class SuggestionRepository {

  async create(data: SuggestionAttributes): Promise<Suggestion> {
    return await Suggestion.create(data);
  }

  async findById(id: number): Promise<Suggestion | null> {
    return await Suggestion.findByPk(id);
  }

  async findAll(): Promise<Suggestion[]> {
    return await Suggestion.findAll({
      order: [['createdAt', 'DESC']],
    });
  }

  async findByContributor(contributorId: number): Promise<Suggestion[]> {
    // Contributor vê apenas as próprias sugestões
    return await Suggestion.findAll({
      where: { contributorId },
      order: [['createdAt', 'DESC']],
    });
  }

  async findPending(): Promise<Suggestion[]> {
    return await Suggestion.findAll({
      where: { status: SuggestionStatus.PENDING },
      order: [['createdAt', 'DESC']],
    });
  }

  async update(id: number, data: Partial<SuggestionAttributes>): Promise<void> {
    await Suggestion.update(data, { where: { id } });
  }

  async updateStatus(
    id: number,
    status: SuggestionStatus,
    rejectionReason?: string
  ): Promise<void> {
    await Suggestion.update(
      { status, rejectionReason: rejectionReason || null },
      { where: { id } }
    );
  }
}