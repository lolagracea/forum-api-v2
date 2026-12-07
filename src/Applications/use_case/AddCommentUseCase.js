import NewComment from '../../Domains/forums/entities/NewComment.js';

class AddCommentUseCase {
  constructor({ forumRepository }) {
    this._forumRepository = forumRepository;
  }

  async execute(ownerId, threadId, payload) {
    const comment = new NewComment(payload);
    return this._forumRepository.addComment({ ...comment, ownerId, threadId });
  }
}

export default AddCommentUseCase;
