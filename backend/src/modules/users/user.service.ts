import bcrypt from 'bcryptjs';
import { UserRepository } from './user.repository';
import { UserRole, UserAttributes, UserStatus } from './user.model';
import { AppError } from '../../shared/AppError';
import { isValidCPF, isValidEmail, isNotEmpty } from '../../utils/validators';
import logger from '../../utils/logger';
import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../../config/env';

// SOLID - SRP: service só tem responsabilidade de aplicar regras de negócio
// SOLID - DIP: recebe o repository pelo construtor (injeção de dependência)

export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  
  // Função separada seguindo SRP — só tem responsabilidade de validar senha
  private validatePassword(password: string): void {
    if (password.length < 8) {
      throw new AppError('Senha deve ter no mínimo 8 caracteres', 400);
    }
    if (!/[A-Z]/.test(password)) {
      throw new AppError('Senha deve ter pelo menos uma letra maiúscula', 400);
    }
    if (!/[0-9]/.test(password)) {
      throw new AppError('Senha deve ter pelo menos um número', 400);
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      throw new AppError('Senha deve ter pelo menos um caractere especial', 400);
    }
  }

  async registerContributor(data: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    cpf: string;
    phone: string;
    zipCode: string;
    street: string;
    neighborhood: string;
    city: string;
    state: string;
    number?: string;
    complement?: string;
  }): Promise<Omit<UserAttributes, 'password'>> {

    
    if (!isNotEmpty(data.name)) throw new AppError('Nome é obrigatório', 400);
    if (!isNotEmpty(data.email)) throw new AppError('E-mail é obrigatório', 400);
    if (!isNotEmpty(data.password)) throw new AppError('Senha é obrigatória', 400);
    if (!isNotEmpty(data.confirmPassword)) throw new AppError('Confirmação de senha é obrigatória', 400);
    if (!isNotEmpty(data.cpf)) throw new AppError('CPF é obrigatório', 400);
    if (!isNotEmpty(data.phone)) throw new AppError('Telefone é obrigatório', 400);
    if (!isNotEmpty(data.zipCode)) throw new AppError('CEP é obrigatório', 400);
    if (!isNotEmpty(data.street)) throw new AppError('Logradouro é obrigatório', 400);
    if (!isNotEmpty(data.neighborhood)) throw new AppError('Bairro é obrigatório', 400);
    if (!isNotEmpty(data.city)) throw new AppError('Cidade é obrigatória', 400);
    if (!isNotEmpty(data.state)) throw new AppError('Estado é obrigatório', 400);

    
    if (!isValidEmail(data.email)) throw new AppError('E-mail inválido', 400);
    if (!isValidCPF(data.cpf)) throw new AppError('CPF inválido', 400);

   
    this.validatePassword(data.password);

    
    if (data.password !== data.confirmPassword) {
      throw new AppError('As senhas não conferem', 400);
    }

    // Remove máscaras antes de verificar duplicidade e salvar
    const cleanedCpf = data.cpf.replace(/[^\d]/g, '');
    const cleanedPhone = data.phone.replace(/[^\d]/g, '');
    const cleanedZipCode = data.zipCode.replace(/[^\d]/g, '');

  
    const emailExists = await this.userRepository.findByEmail(data.email);
    if (emailExists) throw new AppError('E-mail já cadastrado', 409);

    const cpfExists = await this.userRepository.findByCPF(cleanedCpf);
    if (cpfExists) throw new AppError('CPF já cadastrado', 409);

    
    const hashedPassword = await bcrypt.hash(data.password, 10);

   
    const user = await this.userRepository.create({
      name: data.name.trim(),
      email: data.email.toLowerCase().trim(),
      password: hashedPassword,
      cpf: cleanedCpf,
      phone: cleanedPhone,
      zipCode: cleanedZipCode,
      street: data.street.trim(),
      neighborhood: data.neighborhood.trim(),
      city: data.city.trim(),
      state: data.state.trim().toUpperCase(),
      number: data.number?.trim() || null,
      complement: data.complement?.trim() || null,
      role: UserRole.CONTRIBUTOR,
    });

   
    logger.info(`Novo contribuidor cadastrado: ${user.email} | ID: ${user.id}`);

   
    const { password: _, ...userWithoutPassword } = user.toJSON();
    return userWithoutPassword;
  }

  async findAllUsers(): Promise<object[]> {
    return await this.userRepository.findAll();
  }

  async findById(id: number): Promise<Omit<UserAttributes, 'password'> | null> {
    const user = await this.userRepository.findById(id);
    if (!user) return null;
    const { password: _, ...userWithoutPassword } = user.toJSON();
    return userWithoutPassword;
  }

  async blockUser(id: number): Promise<void> {
    const user = await this.userRepository.findById(id);
    if (!user) throw new AppError('Usuário não encontrado', 404);

    await this.userRepository.updateStatus(id, UserStatus.BLOCKED);
    logger.info(`Usuário bloqueado: ID ${id}`);
  }

  async login(email: string, password: string): Promise<{ token: string; user: Omit<UserAttributes, 'password'> }> {

    if (!isNotEmpty(email)) throw new AppError('E-mail é obrigatório', 400);
    if (!isNotEmpty(password)) throw new AppError('Senha é obrigatória', 400);


    const user = await this.userRepository.findByEmail(email);
    if (!user) throw new AppError('E-mail ou senha inválidos', 401);


    if (user.status === UserStatus.BLOCKED) {
      throw new AppError('Usuário bloqueado. Entre em contato com o administrador.', 403);
    }


    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) throw new AppError('E-mail ou senha inválidos', 401);


    const signOptions: SignOptions = {
      expiresIn: env.jwtExpiresIn,
    };

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      env.jwtSecret,
      signOptions
    );

    logger.info(`Login realizado: ${user.email} | Role: ${user.role}`);

    const { password: _, ...userWithoutPassword } = user.toJSON();
    return { token, user: userWithoutPassword };
  }
async deleteUser(id: number): Promise<void> {
  const user = await this.userRepository.findById(id);
  if (!user) throw new AppError('Usuário não encontrado', 404);

  await this.userRepository.delete(id);
  logger.info(`Usuário removido: ID ${id}`);
}

}