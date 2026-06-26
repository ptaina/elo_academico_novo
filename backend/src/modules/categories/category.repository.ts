import Category, { CategoryAttributes } from './category.model';

// SOLID - SRP: repository só tem responsabilidade de acessar o banco
// SOLID - DIP: o service depende dessa classe, não do Sequelize diretamente

export class CategoryRepository {

  async findAll(): Promise<Category[]> {
    return await Category.findAll({ order: [['name', 'ASC']] });
  }

  async findById(id: number): Promise<Category | null> {
    return await Category.findByPk(id);
  }

  async findByName(name: string): Promise<Category | null> {
    return await Category.findOne({ where: { name } });
  }

  async create(data: CategoryAttributes): Promise<Category> {
    return await Category.create(data);
  }

  async delete(id: number): Promise<void> {
    await Category.destroy({ where: { id } });
  }
}