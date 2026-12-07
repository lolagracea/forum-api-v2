import { vi } from 'vitest';
import AddThreadUseCase from '../AddThreadUseCase.js';
import ForumRepository from '../../../Domains/forums/ForumRepository.js';

describe('AddThreadUseCase', () => {
  it('should orchestrate adding a thread for its authenticated owner', async () => {
    const repository = new ForumRepository();
    const payload = { title: 'Title', body: 'Body' };
    // sentinel: the use case must pass through whatever the repository returns
    const repositoryResult = Symbol('persisted thread');
    repository.addThread = vi.fn().mockResolvedValue(repositoryResult);
    const useCase = new AddThreadUseCase({ forumRepository: repository });

    const result = await useCase.execute('user-123', payload);

    expect(repository.addThread).toHaveBeenCalledTimes(1);
    expect(repository.addThread).toHaveBeenCalledWith({
      title: 'Title', body: 'Body', ownerId: 'user-123',
    });
    expect(result).toBe(repositoryResult);
  });

  it('should reject incomplete thread payloads without calling repository', async () => {
    const repository = new ForumRepository();
    repository.addThread = vi.fn();
    const useCase = new AddThreadUseCase({ forumRepository: repository });

    await expect(useCase.execute('user-123', { title: 'Title' })).rejects.toThrow();
    expect(repository.addThread).not.toHaveBeenCalled();
  });
});
