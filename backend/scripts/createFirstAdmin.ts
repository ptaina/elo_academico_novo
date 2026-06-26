import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { connectDatabase } from '../src/config/database';
import User from '../src/modules/users/user.model';
import { UserRole, UserStatus } from '../src/modules/users/user.model';

dotenv.config();

const createFirstAdmin = async (): Promise<void> => {
  await connectDatabase();
  await User.sync();

  const email = 'admin@eloacademico.com';
  const password = 'admin123';

  
  const existing = await User.findOne({ where: { email } });
  if (existing) {
    console.log('Admin já existe no banco de dados!');
    process.exit(0);
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await User.create({
    name: 'Administrador',
    email,
    password: hashedPassword,
    cpf: null,
    role: UserRole.ADMIN,
    status: UserStatus.ACTIVE,
  });

  console.log('Administrador criado com sucesso!');
  console.log(`E-mail: ${email}`);
  console.log(`Senha: ${password}`);
  process.exit(0);
};

createFirstAdmin();