import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
  ) {}

  async create(email: string, password: string): Promise<User> {
    const userExists = await this.userRepository.findOneBy({
      email,
    });

    if (userExists) {
      throw new Error(`User with email ${email} already exists.`);
    }

    const newUser = this.userRepository.create({ email, password });

    return this.userRepository.save(newUser);
  }

  find(email: string): Promise<User[]> {
    return this.userRepository.findBy({ email });
  }

  findOne(id: number): Promise<User | null> {
    if (!id) return Promise.resolve(null);
    return this.userRepository.findOneBy({ id });
  }

  async update(id: number, attrs: Partial<User>): Promise<void> {
    const user = await this.findOne(id);

    if (!user) {
      throw new Error(`User with id ${id} doesn't exist.`);
    }

    Object.assign(user, attrs);

    await this.userRepository.save(user);
  }

  async remove(id: number): Promise<void> {
    const user = await this.findOne(id);

    if (!user) return;

    await this.userRepository.remove(user);
  }
}
