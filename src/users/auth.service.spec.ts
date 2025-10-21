import { Test } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from './users.service';
import { User } from './user.entity';

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(async () => {
    const users: User[] = [];
    const fakeUsersService: Partial<UsersService> = {
      find: (email) =>
        Promise.resolve(
          users.filter(({ email: userEmail }) => email === userEmail),
        ),
      create: (email, password) =>
        new Promise((resolve) => {
          const user = { id: users.length + 1, email, password };
          users.push(user);
          resolve(user);
        }),
    };
    const module = Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: fakeUsersService,
        },
      ],
    }).compile();

    authService = (await module).get(AuthService);
  });

  it('creates an instance of AuthService', () => {
    expect(authService).toBeInstanceOf(AuthService);
  });

  it('sings up a user with hashed password', async () => {
    const user = await authService.signup('test@gmail.com', 'password');

    const [salt, hash] = user.password.split('.');

    expect(user.id).toEqual(1);
    expect(user.email).toEqual('test@gmail.com');
    expect(user.password).not.toEqual('password');
    expect(salt).toBeDefined();
    expect(hash).toBeDefined();
  });

  it('throws an error if the email is already in use', async () => {
    await authService.signup('test@gmail.com', 'password');

    await expect(
      authService.signup('test@gmail.com', 'password'),
    ).rejects.toThrow('User with test@gmail.com already exists');
  });

  it("throws an error if the user doesn't exist", async () => {
    await expect(
      authService.signin('random@gmail.com', 'password'),
    ).rejects.toThrow("User with email random@gmail.com doesn't exist.");
  });

  it('throws an error if the password is incorrect', async () => {
    await authService.signup('test@gmail.com', 'password');

    await expect(
      authService.signin('test@gmail.com', 'random-password'),
    ).rejects.toThrow('Password is incorrect');
  });

  it('returns a usre if the password is correct', async () => {
    await authService.signup('test@gmail.com', 'password');

    const user = await authService.signin('test@gmail.com', 'password');
    expect(user).toBeDefined();
    expect(user.id).toEqual(1);
    expect(user.email).toEqual('test@gmail.com');
  });
});
