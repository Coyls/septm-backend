import { Injectable } from '@nestjs/common';
import { UpdateUserDto } from './dto/update-user.dto';

type User = {
  userId: number;
  email: string;
  password: string;
};

@Injectable()
export class UserService {
  private readonly users = [
    {
      userId: 1,
      email: 'john@test.com',
      password: 'changeme',
    },
    {
      userId: 2,
      email: 'maria@test.com',
      password: 'guess',
    },
  ];

  findAll() {
    return `This action returns all user`;
  }

  async findUserByEmail(email: string): Promise<User | undefined> {
    return this.users.find((user) => user.email === email);
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user : ${updateUserDto.email}`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
