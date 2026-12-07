import InvariantError from '../../../Commons/exceptions/InvariantError.js';

class NewComment {
  constructor(payload) {
    this._verifyPayload(payload);
    this.content = payload.content;
  }

  _verifyPayload(payload) {
    if (!payload || typeof payload !== 'object') {
      throw new InvariantError('tidak dapat membuat komentar karena properti yang dibutuhkan tidak ada');
    }

    const { content } = payload;
    if (!content) {
      throw new InvariantError('tidak dapat membuat komentar karena properti yang dibutuhkan tidak ada');
    }

    if (typeof content !== 'string') {
      throw new InvariantError('content komentar harus berupa string');
    }
  }
}

export default NewComment;
