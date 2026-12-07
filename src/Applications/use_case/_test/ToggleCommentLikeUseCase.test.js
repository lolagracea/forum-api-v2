import { vi } from 'vitest';
import ToggleCommentLikeUseCase from '../ToggleCommentLikeUseCase.js';
import ForumRepository from '../../../Domains/forums/ForumRepository.js';

describe('ToggleCommentLikeUseCase', () => {
  it('should like the comment when the user has not liked it yet', async () => {
    const repository = new ForumRepository();
    repository.getCommentLike = vi.fn().mockResolvedValue(null);
    repository.addCommentLike = vi.fn().mockResolvedValue('like-123');
    repository.deleteCommentLike = vi.fn();
    const useCase = new ToggleCommentLikeUseCase({ forumRepository: repository });

    await useCase.execute('user-123', 'thread-123', 'comment-123');

    expect(repository.getCommentLike)
      .toHaveBeenCalledWith('thread-123', 'comment-123', 'user-123');
    expect(repository.addCommentLike).toHaveBeenCalledWith('comment-123', 'user-123');
    expect(repository.deleteCommentLike).not.toHaveBeenCalled();
  });

  it('should unlike the comment when the user already liked it', async () => {
    const repository = new ForumRepository();
    repository.getCommentLike = vi.fn().mockResolvedValue({ id: 'like-123' });
    repository.addCommentLike = vi.fn();
    repository.deleteCommentLike = vi.fn().mockResolvedValue();
    const useCase = new ToggleCommentLikeUseCase({ forumRepository: repository });

    await useCase.execute('user-123', 'thread-123', 'comment-123');

    expect(repository.deleteCommentLike).toHaveBeenCalledWith('comment-123', 'user-123');
    expect(repository.addCommentLike).not.toHaveBeenCalled();
  });
});
