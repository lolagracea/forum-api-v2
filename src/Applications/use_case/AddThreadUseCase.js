import NewThread from '../../Domains/forums/entities/NewThread.js';

class AddThreadUseCase {
  constructor({ forumRepository }) {
    this._forumRepository = forumRepository;
  }

  async execute(ownerId, payload) {
    const thread = new NewThread(payload);
    return this._forumRepository.addThread({ ...thread, ownerId });
  }
}

export default AddThreadUseCase;
