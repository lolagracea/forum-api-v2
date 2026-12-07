import request from 'supertest';
import { vi } from 'vitest';
import createServer from '../createServer.js';
import AuthenticationTokenManager from '../../../Applications/security/AuthenticationTokenManager.js';
import AddThreadUseCase from '../../../Applications/use_case/AddThreadUseCase.js';
import GetThreadDetailUseCase from '../../../Applications/use_case/GetThreadDetailUseCase.js';

describe('thread HTTP API', () => {
  let tokenManager;
  let addThreadUseCase;
  let getThreadDetailUseCase;
  let app;

  beforeEach(async () => {
    tokenManager = {
      verifyAccessToken: vi.fn().mockResolvedValue(),
      decodePayload: vi.fn().mockResolvedValue({ id: 'user-123' }),
    };
    addThreadUseCase = {
      execute: vi.fn().mockResolvedValue({
        id: 'thread-123',
        title: 'A title',
        owner: 'user-123',
      }),
    };
    getThreadDetailUseCase = {
      execute: vi.fn().mockResolvedValue({
        id: 'thread-123',
        title: 'A title',
        body: 'A body',
        date: '2024-01-01T00:00:00.000Z',
        username: 'owner',
        comments: [],
      }),
    };
    const instances = {
      [AuthenticationTokenManager.name]: tokenManager,
      [AddThreadUseCase.name]: addThreadUseCase,
      [GetThreadDetailUseCase.name]: getThreadDetailUseCase,
    };
    app = await createServer({
      getInstance: (name) => instances[name],
    });
  });

  it('should require a valid access token to add a thread', async () => {
    const response = await request(app)
      .post('/threads')
      .send({ title: 'A title', body: 'A body' });

    expect(response.status).toBe(401);
    expect(response.body.status).toBe('fail');
    expect(addThreadUseCase.execute).not.toHaveBeenCalled();
  });

  it('should add a thread using the authenticated owner id', async () => {
    const response = await request(app)
      .post('/threads')
      .set('Authorization', 'Bearer valid-token')
      .send({ title: 'A title', body: 'A body' });

    expect(response.status).toBe(201);
    expect(response.body.data.addedThread).toStrictEqual({
      id: 'thread-123',
      title: 'A title',
      owner: 'user-123',
    });
    expect(tokenManager.verifyAccessToken).toHaveBeenCalledWith('valid-token');
    expect(addThreadUseCase.execute).toHaveBeenCalledWith('user-123', {
      title: 'A title',
      body: 'A body',
    });
  });

  it('should expose thread details without requiring an access token', async () => {
    const response = await request(app).get('/threads/thread-123');

    expect(response.status).toBe(200);
    expect(response.body.data.thread).toStrictEqual({
      id: 'thread-123',
      title: 'A title',
      body: 'A body',
      date: '2024-01-01T00:00:00.000Z',
      username: 'owner',
      comments: [],
    });
    expect(getThreadDetailUseCase.execute).toHaveBeenCalledWith('thread-123');
    expect(tokenManager.verifyAccessToken).not.toHaveBeenCalled();
  });
});
