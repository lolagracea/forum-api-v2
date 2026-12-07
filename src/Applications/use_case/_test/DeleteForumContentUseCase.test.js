import { vi } from 'vitest';
import AuthorizationError from '../../../Commons/exceptions/AuthorizationError.js';
import ForumRepository from '../../../Domains/forums/ForumRepository.js';
import DeleteCommentUseCase from '../DeleteCommentUseCase.js';
import DeleteReplyUseCase from '../DeleteReplyUseCase.js';

describe('DeleteCommentUseCase', () => {
  it('should soft-delete a comment after verifying its owner', async () => {
    const repository = new ForumRepository();
    repository.getComment = vi.fn().mockResolvedValue({ owner: 'user-123' });
    repository.deleteComment = vi.fn().mockResolvedValue();
    const useCase = new DeleteCommentUseCase({ forumRepository: repository });

    await useCase.execute('user-123', 'thread-123', 'comment-123');

    expect(repository.getComment).toHaveBeenCalledWith('thread-123', 'comment-123');
    expect(repository.deleteComment).toHaveBeenCalledWith('thread-123', 'comment-123');
  });

  it("should forbid deleting another user's comment", async () => {
    const repository = new ForumRepository();
    repository.getComment = vi.fn().mockResolvedValue({ owner: 'other-user' });
    repository.deleteComment = vi.fn();
    const useCase = new DeleteCommentUseCase({ forumRepository: repository });

    await expect(useCase.execute('user-123', 'thread-123', 'comment-123'))
      .rejects.toBeInstanceOf(AuthorizationError);
    expect(repository.deleteComment).not.toHaveBeenCalled();
  });
});

describe('DeleteReplyUseCase', () => {
  it('should soft-delete a reply after verifying its owner', async () => {
    const repository = new ForumRepository();
    repository.getReply = vi.fn().mockResolvedValue({ owner: 'user-123' });
    repository.deleteReply = vi.fn().mockResolvedValue();
    const useCase = new DeleteReplyUseCase({ forumRepository: repository });

    await useCase.execute('user-123', 'thread-123', 'comment-123', 'reply-123');

    expect(repository.getReply)
      .toHaveBeenCalledWith('thread-123', 'comment-123', 'reply-123');
    expect(repository.deleteReply)
      .toHaveBeenCalledWith('thread-123', 'comment-123', 'reply-123');
  });

  it("should forbid deleting another user's reply", async () => {
    const repository = new ForumRepository();
    repository.getReply = vi.fn().mockResolvedValue({ owner: 'other-user' });
    repository.deleteReply = vi.fn();
    const useCase = new DeleteReplyUseCase({ forumRepository: repository });

    await expect(useCase.execute('user-123', 'thread-123', 'comment-123', 'reply-123'))
      .rejects.toBeInstanceOf(AuthorizationError);
    expect(repository.deleteReply).not.toHaveBeenCalled();
  });
});
