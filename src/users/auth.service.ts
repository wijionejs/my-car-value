import { Injectable } from '@nestjs/common';
import { UsersService } from './users.service';
import { randomBytes, scrypt as _scrypt } from 'crypto';
import { promisify } from 'util';
import { User } from './user.entity';

const scrypt = promisify(_scrypt);

@Injectable()
export class AuthService {
  constructor(private userService: UsersService) {}

  async signup(email: string, password: string): Promise<User> {
    const userExists = await this.userService.find(email);

    if (userExists.length) {
      throw new Error(`User with ${email} already exists`);
    }

    const admin = await this.userService.isTableEmpty();

    const salt = randomBytes(8).toString('hex');
    const hash = (await scrypt(password, salt, 32)) as Buffer;
    const hashedPassword = `${salt}.${hash.toString('hex')}`;
    const user = await this.userService.create(email, hashedPassword, admin);

    return user;
  }

  async signin(email: string, password: string): Promise<User> {
    const [user] = await this.userService.find(email);

    if (!user) {
      throw new Error(`User with email ${email} doesn't exist.`);
    }

    const [salt, storedHash] = user.password.split('.');
    const hash = (await scrypt(password, salt, 32)) as Buffer;

    if (storedHash !== hash.toString('hex')) {
      throw new Error('Password is incorrect');
    }

    return user;
  }
}
