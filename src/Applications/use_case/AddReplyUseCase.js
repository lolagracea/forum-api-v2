import NewReply from '../../Domains/forums/entities/NewReply.js';

class AddReplyUseCase {
  constructor({ forumRepository }) {
    this._forumRepository = forumRepository;
  }

  async execute(ownerId, threadId, commentId, payload) {
    const reply = new NewReply(payload);
    return this._forumRepository.addReply({
      ...reply, ownerId, threadId, commentId,
    });
  }
}

export default AddReplyUseCase;
