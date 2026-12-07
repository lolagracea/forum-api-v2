/* istanbul ignore file */
import pool from '../src/Infrastructures/database/postgres/pool.js';

const ForumTableTestHelper = {
  async findThreadById(id) {
    const result = await pool.query({
      text: 'SELECT * FROM threads WHERE id = $1',
      values: [id],
    });
    return result.rows;
  },

  async findCommentById(id) {
    const result = await pool.query({
      text: 'SELECT * FROM comments WHERE id = $1',
      values: [id],
    });
    return result.rows;
  },

  async findReplyById(id) {
    const result = await pool.query({
      text: 'SELECT * FROM replies WHERE id = $1',
      values: [id],
    });
    return result.rows;
  },

  async findLikesByCommentId(commentId) {
    const result = await pool.query({
      text: 'SELECT * FROM comment_likes WHERE comment_id = $1',
      values: [commentId],
    });
    return result.rows;
  },

  async cleanTable() {
    await pool.query('DELETE FROM comment_likes');
    await pool.query('DELETE FROM replies');
    await pool.query('DELETE FROM comments');
    await pool.query('DELETE FROM threads');
  },
};

export default ForumTableTestHelper;
