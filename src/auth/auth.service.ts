import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService) {}

  async register(dto: RegisterDto) {

    const emailExists = await this.prisma.user.findFirst({
      where: { email: dto.email }
    });

    if (emailExists) {
      throw new ConflictException('Email já cadastrado');
    }

    const cpfExists = await this.prisma.user.findFirst({
      where: { cpf: dto.cpf }
    });

    if (cpfExists) {
      throw new ConflictException('CPF já cadastrado');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        cpf: dto.cpf,
        password: hashedPassword,
      }
    });

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}