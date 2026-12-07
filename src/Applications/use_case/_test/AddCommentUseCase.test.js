import { vi } from 'vitest';
import AddCommentUseCase from '../AddCommentUseCase.js';
import ForumRepository from '../../../Domains/forums/ForumRepository.js';

describe('AddCommentUseCase', () => {
  it('should orchestrate adding a comment to a thread correctly', async () => {
    // Arrange
    const repository = new ForumRepository();
    const payload = { content: 'sebuah comment' };
    // sentinel: the use case must pass the repository result through untouched
    const repositoryResult = Symbol('persisted comment');
    repository.addComment = vi.fn().mockResolvedValue(repositoryResult);
    const useCase = new AddCommentUseCase({ forumRepository: repository });

    // Action
    const result = await useCase.execute('user-123', 'thread-123', payload);

    // Assert
    expect(repository.addComment).toHaveBeenCalledTimes(1);
    expect(repository.addComment).toHaveBeenCalledWith({
      content: 'sebuah comment',
      ownerId: 'user-123',
      threadId: 'thread-123',
    });
    expect(result).toBe(repositoryResult);
  });

  it('should reject invalid comment payloads without calling repository', async () => {
    const repository = new ForumRepository();
    repository.addComment = vi.fn();
    const useCase = new AddCommentUseCase({ forumRepository: repository });

    await expect(useCase.execute('user-123', 'thread-123', {})).rejects.toThrow();
    await expect(useCase.execute('user-123', 'thread-123', { content: 123 })).rejects.toThrow();
    expect(repository.addComment).not.toHaveBeenCalled();
  });
});
