import request from 'supertest';
import { vi } from 'vitest';
import createServer from '../createServer.js';
import AuthenticationTokenManager from '../../../Applications/security/AuthenticationTokenManager.js';
import AddThreadUseCase from '../../../Applications/use_case/AddThreadUseCase.js';
import AddCommentUseCase from '../../../Applications/use_case/AddCommentUseCase.js';
import DeleteCommentUseCase from '../../../Applications/use_case/DeleteCommentUseCase.js';
import AddReplyUseCase from '../../../Applications/use_case/AddReplyUseCase.js';
import DeleteReplyUseCase from '../../../Applications/use_case/DeleteReplyUseCase.js';
import GetThreadDetailUseCase from '../../../Applications/use_case/GetThreadDetailUseCase.js';
import NotFoundError from '../../../Commons/exceptions/NotFoundError.js';
import AuthorizationError from '../../../Commons/exceptions/AuthorizationError.js';

const buildApp = async ({ failure, decodedPayload = { id: 'user-123' } }) => {
  const useCase = { execute: vi.fn().mockRejectedValue(failure) };
  const instances = {
    [AuthenticationTokenManager.name]: {
      verifyAccessToken: vi.fn().mockResolvedValue(),
      decodePayload: vi.fn().mockResolvedValue(decodedPayload),
    },
    [AddThreadUseCase.name]: useCase,
    [AddCommentUseCase.name]: useCase,
    [DeleteCommentUseCase.name]: useCase,
    [AddReplyUseCase.name]: useCase,
    [DeleteReplyUseCase.name]: useCase,
    [GetThreadDetailUseCase.name]: useCase,
  };
  const app = await createServer({ getInstance: (name) => instances[name] });
  return { app, useCase };
};

describe('thread HTTP API error handling', () => {
  const restrictedRoutes = [
    ['post', '/threads'],
    ['post', '/threads/thread-123/comments'],
    ['delete', '/threads/thread-123/comments/comment-123'],
    ['post', '/threads/thread-123/comments/comment-123/replies'],
    ['delete', '/threads/thread-123/comments/comment-123/replies/reply-123'],
  ];

  it.each(restrictedRoutes)('should translate a use case NotFoundError on %s %s', async (method, path) => {
    const { app, useCase } = await buildApp({ failure: new NotFoundError('tidak ditemukan') });

    const response = await request(app)[method](path)
      .set('Authorization', 'Bearer valid-token')
      .send({ title: 'A title', body: 'A body', content: 'A content' });

    expect(useCase.execute).toHaveBeenCalled();
    expect(response.status).toBe(404);
    expect(response.body).toStrictEqual({ status: 'fail', message: 'tidak ditemukan' });
  });

  it('should translate a use case AuthorizationError into 403', async () => {
    const { app } = await buildApp({ failure: new AuthorizationError('bukan pemilik komentar') });

    const response = await request(app)
      .delete('/threads/thread-123/comments/comment-123')
      .set('Authorization', 'Bearer valid-token');

    expect(response.status).toBe(403);
    expect(response.body).toStrictEqual({ status: 'fail', message: 'bukan pemilik komentar' });
  });

  it('should translate a use case error on the open thread detail route', async () => {
    const { app, useCase } = await buildApp({ failure: new NotFoundError('thread tidak ditemukan') });

    const response = await request(app).get('/threads/thread-123');

    expect(useCase.execute).toHaveBeenCalledWith('thread-123');
    expect(response.status).toBe(404);
    expect(response.body.message).toBe('thread tidak ditemukan');
  });

  it('should reject a token whose payload carries no user id', async () => {
    const { app, useCase } = await buildApp({
      failure: new NotFoundError('tidak ditemukan'),
      decodedPayload: {},
    });

    const response = await request(app)
      .post('/threads')
      .set('Authorization', 'Bearer valid-token')
      .send({ title: 'A title', body: 'A body' });

    expect(response.status).toBe(401);
    expect(response.body.status).toBe('fail');
    expect(useCase.execute).not.toHaveBeenCalled();
  });

  it('should respond with 500 for an unexpected error', async () => {
    const { app } = await buildApp({ failure: new Error('boom') });

    const response = await request(app).get('/threads/thread-123');

    expect(response.status).toBe(500);
    expect(response.body.status).toBe('error');
  });
});
