import pool from '../../database/postgres/pool.js';
import UsersTableTestHelper from '../../../../tests/UsersTableTestHelper.js';
import ForumTableTestHelper from '../../../../tests/ForumTableTestHelper.js';
import ForumRepositoryPostgres from '../ForumRepositoryPostgres.js';
import NotFoundError from '../../../Commons/exceptions/NotFoundError.js';

describe('ForumRepositoryPostgres', () => {
  afterEach(async () => {
    await ForumTableTestHelper.cleanTable();
    await UsersTableTestHelper.cleanTable();
  });

  afterAll(async () => {
    await pool.end();
  });

  it('persists threads, comments, and replies and soft-deletes comments and replies', async () => {
    await UsersTableTestHelper.addUser({ id: 'user-forum', username: 'forumuser' });
    const repository = new ForumRepositoryPostgres(pool, () => 'fixed-id');

    const thread = await repository.addThread({
      title: 'A thread',
      body: 'Thread body',
      ownerId: 'user-forum',
    });
    expect(thread).toStrictEqual({
      id: 'thread-fixed-id',
      title: 'A thread',
      owner: 'user-forum',
    });
    expect(await ForumTableTestHelper.findThreadById(thread.id)).toHaveLength(1);

    const comment = await repository.addComment({
      content: 'A comment',
      ownerId: 'user-forum',
      threadId: thread.id,
    });
    expect(await ForumTableTestHelper.findCommentById(comment.id)).toHaveLength(1);

    const reply = await repository.addReply({
      content: 'A reply',
      ownerId: 'user-forum',
      threadId: thread.id,
      commentId: comment.id,
    });
    expect(await ForumTableTestHelper.findReplyById(reply.id)).toHaveLength(1);

    await repository.deleteComment(thread.id, comment.id);
    await repository.deleteReply(thread.id, comment.id, reply.id);

    expect((await ForumTableTestHelper.findCommentById(comment.id))[0].is_deleted).toBe(true);
    expect((await ForumTableTestHelper.findReplyById(reply.id))[0].is_deleted).toBe(true);
  });


  it('should return thread details with comments and replies ordered ascending by date', async () => {
    await UsersTableTestHelper.addUser({ id: 'user-a', username: 'dicoding' });
    await UsersTableTestHelper.addUser({ id: 'user-b', username: 'johndoe' });
    let sequence = 0;
    const repository = new ForumRepositoryPostgres(pool, () => {
      sequence += 1;
      return `id-${sequence}`;
    });

    const thread = await repository.addThread({
      title: 'sebuah thread', body: 'sebuah body thread', ownerId: 'user-a',
    });
    const firstComment = await repository.addComment({
      content: 'komentar pertama', ownerId: 'user-a', threadId: thread.id,
    });
    const secondComment = await repository.addComment({
      content: 'komentar kedua', ownerId: 'user-b', threadId: thread.id,
    });
    const firstReply = await repository.addReply({
      content: 'balasan pertama', ownerId: 'user-b', threadId: thread.id, commentId: firstComment.id,
    });
    const secondReply = await repository.addReply({
      content: 'balasan kedua', ownerId: 'user-a', threadId: thread.id, commentId: firstComment.id,
    });
    await repository.deleteComment(thread.id, secondComment.id);
    await repository.deleteReply(thread.id, firstComment.id, secondReply.id);

    const detail = await repository.getThreadDetails(thread.id);

    expect(detail.id).toEqual(thread.id);
    expect(detail.title).toEqual('sebuah thread');
    expect(detail.body).toEqual('sebuah body thread');
    expect(detail.username).toEqual('dicoding');
    expect(detail.date).toBeInstanceOf(Date);

    expect(detail.comments.map(({ id }) => id))
      .toStrictEqual([firstComment.id, secondComment.id]);
    expect(detail.comments[0].username).toEqual('dicoding');
    expect(detail.comments[0].content).toEqual('komentar pertama');
    expect(detail.comments[0].isDeleted).toBe(false);
    expect(detail.comments[1].username).toEqual('johndoe');
    expect(detail.comments[1].isDeleted).toBe(true);

    expect(detail.comments[0].replies.map(({ id }) => id))
      .toStrictEqual([firstReply.id, secondReply.id]);
    expect(detail.comments[0].replies[0].username).toEqual('johndoe');
    expect(detail.comments[0].replies[0].content).toEqual('balasan pertama');
    expect(detail.comments[0].replies[0].isDeleted).toBe(false);
    expect(detail.comments[0].replies[1].isDeleted).toBe(true);
    expect(detail.comments[1].replies).toStrictEqual([]);
  });

  describe('when the referenced resource does not exist', () => {
    it('should throw NotFoundError for an unknown thread', async () => {
      const repository = new ForumRepositoryPostgres(pool, () => 'fixed-id');

      await expect(repository.addComment({
        content: 'A comment', ownerId: 'user-forum', threadId: 'thread-xxx',
      })).rejects.toThrow(NotFoundError);
      await expect(repository.getComment('thread-xxx', 'comment-xxx')).rejects.toThrow(NotFoundError);
      await expect(repository.deleteComment('thread-xxx', 'comment-xxx')).rejects.toThrow(NotFoundError);
      await expect(repository.getThreadDetails('thread-xxx')).rejects.toThrow(NotFoundError);
    });

    it('should throw NotFoundError for an unknown comment', async () => {
      await UsersTableTestHelper.addUser({ id: 'user-forum', username: 'forumuser' });
      const repository = new ForumRepositoryPostgres(pool, () => 'fixed-id');
      const thread = await repository.addThread({
        title: 'A thread', body: 'Thread body', ownerId: 'user-forum',
      });

      await expect(repository.getComment(thread.id, 'comment-xxx')).rejects.toThrow(NotFoundError);
      await expect(repository.addReply({
        content: 'A reply', ownerId: 'user-forum', threadId: thread.id, commentId: 'comment-xxx',
      })).rejects.toThrow(NotFoundError);
      await expect(repository.getReply(thread.id, 'comment-xxx', 'reply-xxx'))
        .rejects.toThrow(NotFoundError);
      await expect(repository.deleteReply(thread.id, 'comment-xxx', 'reply-xxx'))
        .rejects.toThrow(NotFoundError);
    });

    it('should throw NotFoundError for an unknown or already deleted reply', async () => {
      await UsersTableTestHelper.addUser({ id: 'user-forum', username: 'forumuser' });
      const repository = new ForumRepositoryPostgres(pool, () => 'fixed-id');
      const thread = await repository.addThread({
        title: 'A thread', body: 'Thread body', ownerId: 'user-forum',
      });
      const comment = await repository.addComment({
        content: 'A comment', ownerId: 'user-forum', threadId: thread.id,
      });
      const reply = await repository.addReply({
        content: 'A reply', ownerId: 'user-forum', threadId: thread.id, commentId: comment.id,
      });

      await expect(repository.getReply(thread.id, comment.id, 'reply-xxx'))
        .rejects.toThrow(NotFoundError);

      await repository.deleteReply(thread.id, comment.id, reply.id);
      await expect(repository.getReply(thread.id, comment.id, reply.id))
        .rejects.toThrow(NotFoundError);
    });

    it('should throw NotFoundError when getting an already deleted comment', async () => {
      await UsersTableTestHelper.addUser({ id: 'user-forum', username: 'forumuser' });
      const repository = new ForumRepositoryPostgres(pool, () => 'fixed-id');
      const thread = await repository.addThread({
        title: 'A thread', body: 'Thread body', ownerId: 'user-forum',
      });
      const comment = await repository.addComment({
        content: 'A comment', ownerId: 'user-forum', threadId: thread.id,
      });

      expect(await repository.getComment(thread.id, comment.id))
        .toStrictEqual({ owner: 'user-forum' });

      await repository.deleteComment(thread.id, comment.id);
      await expect(repository.getComment(thread.id, comment.id)).rejects.toThrow(NotFoundError);
    });
  });
  describe('comment likes', () => {
    it('should add, detect, and remove a like, and count it on thread details', async () => {
      await UsersTableTestHelper.addUser({ id: 'user-like', username: 'likeuser' });
      let sequence = 0;
      const repository = new ForumRepositoryPostgres(pool, () => {
        sequence += 1;
        return `id-${sequence}`;
      });
      const thread = await repository.addThread({
        title: 'A thread', body: 'Thread body', ownerId: 'user-like',
      });
      const comment = await repository.addComment({
        content: 'A comment', ownerId: 'user-like', threadId: thread.id,
      });

      expect(await repository.getCommentLike(thread.id, comment.id, 'user-like')).toBeNull();

      const likeId = await repository.addCommentLike(comment.id, 'user-like');
      expect(likeId).toBe('like-id-3');
      expect(await ForumTableTestHelper.findLikesByCommentId(comment.id)).toHaveLength(1);
      expect(await repository.getCommentLike(thread.id, comment.id, 'user-like'))
        .toStrictEqual({ id: likeId });

      let details = await repository.getThreadDetails(thread.id);
      expect(details.comments[0].likeCount).toBe(1);

      await repository.deleteCommentLike(comment.id, 'user-like');
      expect(await ForumTableTestHelper.findLikesByCommentId(comment.id)).toHaveLength(0);

      details = await repository.getThreadDetails(thread.id);
      expect(details.comments[0].likeCount).toBe(0);
    });

    it('should throw NotFoundError when liking a comment that does not exist', async () => {
      await UsersTableTestHelper.addUser({ id: 'user-like', username: 'likeuser' });
      const repository = new ForumRepositoryPostgres(pool, () => 'fixed-id');
      const thread = await repository.addThread({
        title: 'A thread', body: 'Thread body', ownerId: 'user-like',
      });

      await expect(repository.getCommentLike(thread.id, 'comment-xxx', 'user-like'))
        .rejects.toThrow(NotFoundError);
    });
  });
});
