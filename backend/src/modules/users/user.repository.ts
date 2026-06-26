import User, { UserAttributes, UserRole, UserStatus } from './user.model';

// SOLID - SRP: repository só tem responsabilidade de acessar o banco
// SOLID - DIP: o service vai depender dessa classe, não do Sequelize diretamente

export class UserRepository {

  async create(data: UserAttributes): Promise<User> {
    return await User.create(data);
  }

  async findByEmail(email: string): Promise<User | null> {
    return await User.findOne({ where: { email } });
  }

  async findByCPF(cpf: string): Promise<User | null> {
    return await User.findOne({ where: { cpf } });
  }

  async findById(id: number): Promise<User | null> {
    return await User.findByPk(id);
  }

  async findAll(): Promise<User[]> {
    return await User.findAll({
      attributes: { exclude: ['password'] },
    });
  }

  async updateStatus(id: number, status: UserStatus): Promise<void> {
  await User.update({ status }, { where: { id } });
}

async delete(id: number): Promise<void> {
  await User.destroy({ where: { id } });
}

}