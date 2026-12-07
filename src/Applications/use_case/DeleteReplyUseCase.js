import AuthorizationError from '../../Commons/exceptions/AuthorizationError.js';

class DeleteReplyUseCase {
  constructor({ forumRepository }) {
    this._forumRepository = forumRepository;
  }

  async execute(ownerId, threadId, commentId, replyId) {
    const reply = await this._forumRepository.getReply(threadId, commentId, replyId);
    if (reply.owner !== ownerId) {
      throw new AuthorizationError('anda tidak berhak menghapus balasan ini');
    }
    await this._forumRepository.deleteReply(threadId, commentId, replyId);
  }
}

export default DeleteReplyUseCase;
