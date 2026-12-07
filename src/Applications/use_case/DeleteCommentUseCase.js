import AuthorizationError from '../../Commons/exceptions/AuthorizationError.js';

class DeleteCommentUseCase {
  constructor({ forumRepository }) {
    this._forumRepository = forumRepository;
  }

  async execute(ownerId, threadId, commentId) {
    const comment = await this._forumRepository.getComment(threadId, commentId);
    if (comment.owner !== ownerId) {
      throw new AuthorizationError('anda tidak berhak menghapus komentar ini');
    }
    await this._forumRepository.deleteComment(threadId, commentId);
  }
}

export default DeleteCommentUseCase;
