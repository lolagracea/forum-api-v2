import { vi } from 'vitest';
import AddReplyUseCase from '../AddReplyUseCase.js';
import ForumRepository from '../../../Domains/forums/ForumRepository.js';

describe('AddReplyUseCase', () => {
  it('should orchestrate adding a reply to a comment correctly', async () => {
    // Arrange
    const repository = new ForumRepository();
    const payload = { content: 'sebuah balasan' };
    // sentinel: the use case must pass the repository result through untouched
    const repositoryResult = Symbol('persisted reply');
    repository.addReply = vi.fn().mockResolvedValue(repositoryResult);
    const useCase = new AddReplyUseCase({ forumRepository: repository });

    // Action
    const result = await useCase.execute('user-123', 'thread-123', 'comment-123', payload);

    // Assert
    expect(repository.addReply).toHaveBeenCalledTimes(1);
    expect(repository.addReply).toHaveBeenCalledWith({
      content: 'sebuah balasan',
      ownerId: 'user-123',
      threadId: 'thread-123',
      commentId: 'comment-123',
    });
    expect(result).toBe(repositoryResult);
  });

  it('should reject invalid reply payloads without calling repository', async () => {
    const repository = new ForumRepository();
    repository.addReply = vi.fn();
    const useCase = new AddReplyUseCase({ forumRepository: repository });

    await expect(useCase.execute('user-123', 'thread-123', 'comment-123', {})).rejects.toThrow();
    await expect(useCase.execute('user-123', 'thread-123', 'comment-123', { content: 123 })).rejects.toThrow();
    expect(repository.addReply).not.toHaveBeenCalled();
  });
});
