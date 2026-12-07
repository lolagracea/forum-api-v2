class ToggleCommentLikeUseCase {
  constructor({ forumRepository }) {
    this._forumRepository = forumRepository;
  }

  async execute(ownerId, threadId, commentId) {
    const like = await this._forumRepository.getCommentLike(threadId, commentId, ownerId);

    if (like) {
      await this._forumRepository.deleteCommentLike(commentId, ownerId);
      return;
    }

    await this._forumRepository.addCommentLike(commentId, ownerId);
  }
}

export default ToggleCommentLikeUseCase;
