import InvariantError from '../../../Commons/exceptions/InvariantError.js';

class NewThread {
  constructor(payload) {
    this._verifyPayload(payload);
    const { title, body } = payload;
    this.title = title;
    this.body = body;
  }

  _verifyPayload(payload) {
    if (!payload || typeof payload !== 'object') {
      throw new InvariantError('tidak dapat membuat thread baru karena properti yang dibutuhkan tidak ada');
    }

    const { title, body } = payload;
    if (!title || !body) {
      throw new InvariantError('tidak dapat membuat thread baru karena properti yang dibutuhkan tidak ada');
    }

    if (typeof title !== 'string' || typeof body !== 'string') {
      throw new InvariantError('title dan body harus berupa string');
    }
  }
}

export default NewThread;
