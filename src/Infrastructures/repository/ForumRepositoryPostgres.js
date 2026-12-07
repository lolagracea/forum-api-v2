import { nanoid } from 'nanoid';
import NotFoundError from '../../Commons/exceptions/NotFoundError.js';
import ForumRepository from '../../Domains/forums/ForumRepository.js';

class ForumRepositoryPostgres extends ForumRepository {
  constructor(pool, idGenerator = nanoid) {
    super();
    this._pool = pool;
    this._idGenerator = idGenerator;
  }

  async addThread({ title, body, ownerId }) {
    const id = `thread-${this._idGenerator()}`;
    const result = await this._pool.query({
      text: `INSERT INTO threads (id, title, body, owner)
        VALUES ($1, $2, $3, $4) RETURNING id, title, owner`,
      values: [id, title, body, ownerId],
    });
    return result.rows[0];
  }

  async addComment({ content, ownerId, threadId }) {
    await this._verifyThread(threadId);
    const id = `comment-${this._idGenerator()}`;
    const result = await this._pool.query({
      text: `INSERT INTO comments (id, content, owner, thread_id)
        VALUES ($1, $2, $3, $4) RETURNING id, content, owner`,
      values: [id, content, ownerId, threadId],
    });
    return result.rows[0];
  }

  async getComment(threadId, commentId) {
    await this._verifyThread(threadId);
    const result = await this._pool.query({
      text: `SELECT owner FROM comments
        WHERE id = $1 AND thread_id = $2 AND is_deleted = FALSE`,
      values: [commentId, threadId],
    });
    if (!result.rowCount) {
      throw new NotFoundError('komentar tidak ditemukan');
    }
    return result.rows[0];
  }

  async deleteComment(threadId, commentId) {
    await this._verifyThread(threadId);
    await this._pool.query({
      text: 'UPDATE comments SET is_deleted = TRUE WHERE id = $1 AND thread_id = $2',
      values: [commentId, threadId],
    });
  }

  async addReply({ content, ownerId, threadId, commentId }) {
    await this._verifyComment(threadId, commentId);
    const id = `reply-${this._idGenerator()}`;
    const result = await this._pool.query({
      text: `INSERT INTO replies (id, content, owner, comment_id)
        VALUES ($1, $2, $3, $4) RETURNING id, content, owner`,
      values: [id, content, ownerId, commentId],
    });
    return result.rows[0];
  }

  async getReply(threadId, commentId, replyId) {
    await this._verifyComment(threadId, commentId);
    const result = await this._pool.query({
      text: `SELECT owner FROM replies
        WHERE id = $1 AND comment_id = $2 AND is_deleted = FALSE`,
      values: [replyId, commentId],
    });
    if (!result.rowCount) {
      throw new NotFoundError('balasan tidak ditemukan');
    }
    return result.rows[0];
  }

  async deleteReply(threadId, commentId, replyId) {
    await this._verifyComment(threadId, commentId);
    await this._pool.query({
      text: `UPDATE replies SET is_deleted = TRUE
        WHERE id = $1 AND comment_id = $2`,
      values: [replyId, commentId],
    });
  }

  async getCommentLike(threadId, commentId, ownerId) {
    await this._verifyComment(threadId, commentId);
    const result = await this._pool.query({
      text: 'SELECT id FROM comment_likes WHERE comment_id = $1 AND owner = $2',
      values: [commentId, ownerId],
    });
    return result.rows[0] ?? null;
  }

  async addCommentLike(commentId, ownerId) {
    const id = `like-${this._idGenerator()}`;
    await this._pool.query({
      text: 'INSERT INTO comment_likes (id, comment_id, owner) VALUES ($1, $2, $3)',
      values: [id, commentId, ownerId],
    });
    return id;
  }

  async deleteCommentLike(commentId, ownerId) {
    await this._pool.query({
      text: 'DELETE FROM comment_likes WHERE comment_id = $1 AND owner = $2',
      values: [commentId, ownerId],
    });
  }

  async getThreadDetails(threadId) {
    const threadResult = await this._pool.query({
      text: `SELECT threads.id, threads.title, threads.body, threads.date, users.username
        FROM threads JOIN users ON threads.owner = users.id WHERE threads.id = $1`,
      values: [threadId],
    });
    if (!threadResult.rowCount) {
      throw new NotFoundError('thread tidak ditemukan');
    }

    const commentsResult = await this._pool.query({
      text: `SELECT comments.id, users.username, comments.date, comments.content,
          comments.is_deleted AS "isDeleted",
          COUNT(comment_likes.id)::int AS "likeCount"
        FROM comments
        JOIN users ON comments.owner = users.id
        LEFT JOIN comment_likes ON comment_likes.comment_id = comments.id
        WHERE comments.thread_id = $1
        GROUP BY comments.id, users.username
        ORDER BY comments.date ASC`,
      values: [threadId],
    });
    const comments = await Promise.all(commentsResult.rows.map(async (comment) => {
      const repliesResult = await this._pool.query({
        text: `SELECT replies.id, replies.content, replies.date, users.username,
            replies.is_deleted AS "isDeleted"
          FROM replies JOIN users ON replies.owner = users.id
          WHERE replies.comment_id = $1 ORDER BY replies.date ASC`,
        values: [comment.id],
      });
      return { ...comment, replies: repliesResult.rows };
    }));

    return { ...threadResult.rows[0], comments };
  }

  async _verifyThread(threadId) {
    const result = await this._pool.query({
      text: 'SELECT id FROM threads WHERE id = $1',
      values: [threadId],
    });
    if (!result.rowCount) {
      throw new NotFoundError('thread tidak ditemukan');
    }
  }

  async _verifyComment(threadId, commentId) {
    await this._verifyThread(threadId);
    const result = await this._pool.query({
      text: 'SELECT id FROM comments WHERE id = $1 AND thread_id = $2',
      values: [commentId, threadId],
    });
    if (!result.rowCount) {
      throw new NotFoundError('komentar tidak ditemukan');
    }
  }
}

export default ForumRepositoryPostgres;
