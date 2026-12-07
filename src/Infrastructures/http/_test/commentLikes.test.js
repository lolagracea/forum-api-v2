import request from 'supertest';
import pool from '../../database/postgres/pool.js';
import container from '../../container.js';
import createServer from '../createServer.js';
import UsersTableTestHelper from '../../../../tests/UsersTableTestHelper.js';
import AuthenticationsTableTestHelper from '../../../../tests/AuthenticationsTableTestHelper.js';
import ForumTableTestHelper from '../../../../tests/ForumTableTestHelper.js';

const registerAndLogin = async (app, username) => {
  await request(app).post('/users').send({
    username, password: 'secret', fullname: username,
  });
  const response = await request(app).post('/authentications').send({
    username, password: 'secret',
  });
  return `Bearer ${response.body.data.accessToken}`;
};

describe('PUT /threads/{threadId}/comments/{commentId}/likes', () => {
  afterEach(async () => {
    await ForumTableTestHelper.cleanTable();
    await AuthenticationsTableTestHelper.cleanTable();
    await UsersTableTestHelper.cleanTable();
  });

  afterAll(async () => {
    await pool.end();
  });

  it('should toggle the like and expose likeCount on the thread detail', async () => {
    const app = await createServer(container);
    const firstUser = await registerAndLogin(app, 'likeuser');
    const secondUser = await registerAndLogin(app, 'otheruser');

    const threadResponse = await request(app)
      .post('/threads')
      .set('Authorization', firstUser)
      .send({ title: 'sebuah thread', body: 'sebuah body thread' });
    const { id: threadId } = threadResponse.body.data.addedThread;

    const commentResponse = await request(app)
      .post(`/threads/${threadId}/comments`)
      .set('Authorization', firstUser)
      .send({ content: 'sebuah comment' });
    const { id: commentId } = commentResponse.body.data.addedComment;

    const likeResponse = await request(app)
      .put(`/threads/${threadId}/comments/${commentId}/likes`)
      .set('Authorization', firstUser);
    expect(likeResponse.status).toBe(200);
    expect(likeResponse.body).toStrictEqual({ status: 'success' });

    await request(app)
      .put(`/threads/${threadId}/comments/${commentId}/likes`)
      .set('Authorization', secondUser);
    expect(await ForumTableTestHelper.findLikesByCommentId(commentId)).toHaveLength(2);

    let detail = await request(app).get(`/threads/${threadId}`);
    expect(detail.body.data.thread.comments[0].likeCount).toBe(2);

    // permintaan kedua dari pengguna yang sama membatalkan suka
    const unlikeResponse = await request(app)
      .put(`/threads/${threadId}/comments/${commentId}/likes`)
      .set('Authorization', firstUser);
    expect(unlikeResponse.status).toBe(200);
    expect(await ForumTableTestHelper.findLikesByCommentId(commentId)).toHaveLength(1);

    detail = await request(app).get(`/threads/${threadId}`);
    expect(detail.body.data.thread.comments[0].likeCount).toBe(1);
  });

  it('should respond 401 when request has no access token', async () => {
    const app = await createServer(container);

    const response = await request(app).put('/threads/thread-123/comments/comment-123/likes');

    expect(response.status).toBe(401);
  });

  it('should respond 404 when the comment does not exist', async () => {
    const app = await createServer(container);
    const authorization = await registerAndLogin(app, 'likeuser');
    const threadResponse = await request(app)
      .post('/threads')
      .set('Authorization', authorization)
      .send({ title: 'sebuah thread', body: 'sebuah body thread' });
    const { id: threadId } = threadResponse.body.data.addedThread;

    const response = await request(app)
      .put(`/threads/${threadId}/comments/comment-xxx/likes`)
      .set('Authorization', authorization);

    expect(response.status).toBe(404);
    expect(response.body.status).toBe('fail');
  });
});
