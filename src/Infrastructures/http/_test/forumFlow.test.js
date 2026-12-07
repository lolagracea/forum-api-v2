import request from 'supertest';
import pool from '../../database/postgres/pool.js';
import container from '../../container.js';
import createServer from '../createServer.js';
import UsersTableTestHelper from '../../../../tests/UsersTableTestHelper.js';
import AuthenticationsTableTestHelper from '../../../../tests/AuthenticationsTableTestHelper.js';
import ForumTableTestHelper from '../../../../tests/ForumTableTestHelper.js';

describe('Forum API functional flow', () => {
  afterEach(async () => {
    await ForumTableTestHelper.cleanTable();
    await AuthenticationsTableTestHelper.cleanTable();
    await UsersTableTestHelper.cleanTable();
  });

  afterAll(async () => {
    await pool.end();
  });

  it('should create, display, and soft-delete a thread comment and reply', async () => {
    const app = await createServer(container);
    await request(app).post('/users').send({
      username: 'forumflow',
      password: 'secret',
      fullname: 'Forum Flow',
    });

    const loginResponse = await request(app).post('/authentications').send({
      username: 'forumflow',
      password: 'secret',
    });
    const { accessToken } = loginResponse.body.data;
    const authorization = `Bearer ${accessToken}`;

    const threadResponse = await request(app)
      .post('/threads')
      .set('Authorization', authorization)
      .send({ title: 'Thread title', body: 'Thread body' });
    expect(threadResponse.status).toBe(201);

    const { id: threadId } = threadResponse.body.data.addedThread;
    expect(await ForumTableTestHelper.findThreadById(threadId)).toHaveLength(1);

    const commentResponse = await request(app)
      .post(`/threads/${threadId}/comments`)
      .set('Authorization', authorization)
      .send({ content: 'Comment content' });
    expect(commentResponse.status).toBe(201);

    const { id: commentId } = commentResponse.body.data.addedComment;
    expect(await ForumTableTestHelper.findCommentById(commentId)).toHaveLength(1);

    const replyResponse = await request(app)
      .post(`/threads/${threadId}/comments/${commentId}/replies`)
      .set('Authorization', authorization)
      .send({ content: 'Reply content' });
    expect(replyResponse.status).toBe(201);

    const { id: replyId } = replyResponse.body.data.addedReply;
    expect(await ForumTableTestHelper.findReplyById(replyId)).toHaveLength(1);

    const detailResponse = await request(app).get(`/threads/${threadId}`);
    expect(detailResponse.status).toBe(200);
    expect(detailResponse.body.data.thread.comments[0].replies[0].content)
      .toBe('Reply content');

    const deleteCommentResponse = await request(app)
      .delete(`/threads/${threadId}/comments/${commentId}`)
      .set('Authorization', authorization);
    expect(deleteCommentResponse.status).toBe(200);

    const deleteReplyResponse = await request(app)
      .delete(`/threads/${threadId}/comments/${commentId}/replies/${replyId}`)
      .set('Authorization', authorization);
    expect(deleteReplyResponse.status).toBe(200);
    expect((await ForumTableTestHelper.findCommentById(commentId))[0].is_deleted).toBe(true);
    expect((await ForumTableTestHelper.findReplyById(replyId))[0].is_deleted).toBe(true);

    const deletedDetailResponse = await request(app).get(`/threads/${threadId}`);
    const [comment] = deletedDetailResponse.body.data.thread.comments;
    expect(comment.content).toBe('**komentar telah dihapus**');
    expect(comment.replies[0].content).toBe('**balasan telah dihapus**');
  });
});
