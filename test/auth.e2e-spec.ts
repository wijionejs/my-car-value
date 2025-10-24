import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('Authentication system (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('handles a sign-up request', () => {
    const email = 'test12d33@gmail.com';
    return request(app.getHttpServer())
      .post('/auth/sign-up')
      .send({
        email: email,
        password: 'password',
      })
      .expect(201)
      .then((res) => {
        const { email, id } = res.body as { email: string; id: number };
        expect(id).toBeDefined();
        expect(email).toEqual(email);
      });
  });

  it('sings up as a new user and then correctly gets data', async () => {
    const email = 'test@gmail.com';
    const res = await request(app.getHttpServer())
      .post('/auth/sign-up')
      .send({
        email: email,
        password: 'password',
      })
      .expect(201);

    const cookie = res.get('Set-Cookie') as unknown as string;

    const { body } = (await request(app.getHttpServer())
      .get('/auth/who-am-i')
      .set('Cookie', cookie)
      .expect(200)) as { body: { email?: string } };

    expect(body.email).toEqual(email);
  });
});
