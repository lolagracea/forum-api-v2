import ForumRepository from '../ForumRepository.js';

describe('ForumRepository interface', () => {
  it('should throw error when invoke abstract behavior', async () => {
    // Arrange
    const forumRepository = new ForumRepository();

    // Action and Assert
    await expect(forumRepository.addThread({})).rejects.toThrowError('FORUM_REPOSITORY.METHOD_NOT_IMPLEMENTED');
    await expect(forumRepository.addComment({})).rejects.toThrowError('FORUM_REPOSITORY.METHOD_NOT_IMPLEMENTED');
    await expect(forumRepository.getComment('', '')).rejects.toThrowError('FORUM_REPOSITORY.METHOD_NOT_IMPLEMENTED');
    await expect(forumRepository.deleteComment('', '')).rejects.toThrowError('FORUM_REPOSITORY.METHOD_NOT_IMPLEMENTED');
    await expect(forumRepository.addReply({})).rejects.toThrowError('FORUM_REPOSITORY.METHOD_NOT_IMPLEMENTED');
    await expect(forumRepository.getReply('', '')).rejects.toThrowError('FORUM_REPOSITORY.METHOD_NOT_IMPLEMENTED');
    await expect(forumRepository.deleteReply('', '')).rejects.toThrowError('FORUM_REPOSITORY.METHOD_NOT_IMPLEMENTED');
    await expect(forumRepository.getCommentLike('', '', '')).rejects.toThrowError('FORUM_REPOSITORY.METHOD_NOT_IMPLEMENTED');
    await expect(forumRepository.addCommentLike('', '')).rejects.toThrowError('FORUM_REPOSITORY.METHOD_NOT_IMPLEMENTED');
    await expect(forumRepository.deleteCommentLike('', '')).rejects.toThrowError('FORUM_REPOSITORY.METHOD_NOT_IMPLEMENTED');
    await expect(forumRepository.getThreadDetails('')).rejects.toThrowError('FORUM_REPOSITORY.METHOD_NOT_IMPLEMENTED');
  });
});
