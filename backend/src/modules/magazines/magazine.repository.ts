import { Op } from 'sequelize';
import Magazine, { MagazineAttributes, QualisClassification } from './magazine.model';

// SOLID - SRP: repository só tem responsabilidade de acessar o banco
// SOLID - DIP: o service depende desta classe, não do Sequelize diretamente

export interface SearchFilters {
  search?: string;
  qualis?: QualisClassification;
  hasFee?: boolean;
  knowledgeArea?: string;
}

const QUALIS_ORDER: Record<string, number> = {
  A1: 1, A2: 2, A3: 3, A4: 4,
  B1: 5, B2: 6, B3: 7, B4: 8,
  C: 9,
};

export class MagazineRepository {

  async create(data: MagazineAttributes): Promise<Magazine> {
    return await Magazine.create(data);
  }

  async findById(id: number): Promise<Magazine | null> {
    return await Magazine.findByPk(id);
  }

  async findByISSN(issn: string): Promise<Magazine | null> {
    return await Magazine.findOne({ where: { issn } });
  }

  async findWithFilters(filters: SearchFilters): Promise<Magazine[]> {
  
    const whereClause: Record<string, unknown> = { isActive: true };
    const orConditions: Record<string, unknown>[] = [];

    if (filters.search) {
      const searchTerm = filters.search.trim();
      const searchTermUpper = searchTerm.toUpperCase();

      
      if (['GRATUITA', 'GRATUITO', 'SEM TAXA'].includes(searchTermUpper)) {
        orConditions.push({ hasFee: false });
      } else if (['PAGA', 'PAGO', 'COM TAXA', 'POSSUI TAXA'].includes(searchTermUpper)) {
        orConditions.push({ hasFee: true });
      }

    
      orConditions.push({ name: { [Op.like]: `%${searchTerm}%` } });

     
      orConditions.push({ knowledgeArea: { [Op.like]: `%${searchTerm}%` } });

     
      orConditions.push({ qualis: { [Op.like]: `%${searchTermUpper}%` } });

      whereClause[Op.or as unknown as string] = orConditions;
    }

    if (filters.qualis) whereClause['qualis'] = filters.qualis;
    if (filters.hasFee !== undefined) whereClause['hasFee'] = filters.hasFee;
    if (filters.knowledgeArea) {
      whereClause['knowledgeArea'] = { [Op.like]: `%${filters.knowledgeArea}%` };
    }

    const magazines = await Magazine.findAll({ where: whereClause });

    
    return magazines.sort((a, b) =>
      (QUALIS_ORDER[a.qualis] || 99) - (QUALIS_ORDER[b.qualis] || 99)
    );
  }

  async update(id: number, data: Partial<MagazineAttributes>): Promise<void> {
    await Magazine.update(data, { where: { id } });
  }

  async softDelete(id: number): Promise<void> {
    // Soft delete — não remove do banco, só desativa - Isso preserva o histórico e evita perda de dados
    await Magazine.update({ isActive: false }, { where: { id } });
  }
}