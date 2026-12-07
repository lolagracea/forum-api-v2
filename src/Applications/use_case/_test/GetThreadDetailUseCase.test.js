import { vi } from 'vitest';
import GetThreadDetailUseCase from '../GetThreadDetailUseCase.js';
import ForumRepository from '../../../Domains/forums/ForumRepository.js';

describe('GetThreadDetailUseCase', () => {
  it('should replace deleted comment and reply content and return the public shape', async () => {
    const repository = new ForumRepository();
    repository.getThreadDetails = vi.fn().mockResolvedValue({
      id: 'thread-123',
      title: 'Title',
      body: 'Body',
      date: new Date('2024-01-01T00:00:00.000Z'),
      username: 'owner',
      comments: [{
        id: 'comment-123',
        username: 'commenter',
        date: new Date('2024-01-01T00:01:00.000Z'),
        content: 'deleted text',
        isDeleted: true,
        likeCount: 0,
        replies: [{
          id: 'reply-123',
          username: 'replier',
          date: new Date('2024-01-01T00:02:00.000Z'),
          content: 'deleted reply',
          isDeleted: true,
        }],
      }],
    });
    const useCase = new GetThreadDetailUseCase({ forumRepository: repository });

    const result = await useCase.execute('thread-123');

    expect(repository.getThreadDetails).toHaveBeenCalledWith('thread-123');
    expect(result.comments[0].content).toBe('**komentar telah dihapus**');
    expect(result.comments[0].replies[0].content).toBe('**balasan telah dihapus**');
    expect(result.comments[0]).not.toHaveProperty('isDeleted');
    expect(result.comments[0].likeCount).toBe(0);
    expect(result.comments[0].replies[0]).not.toHaveProperty('isDeleted');
  });


  it('should keep the content of comments and replies that were not deleted', async () => {
    const repository = new ForumRepository();
    const firstDate = new Date('2024-01-01T00:01:00.000Z');
    const secondDate = new Date('2024-01-01T00:02:00.000Z');
    repository.getThreadDetails = vi.fn().mockResolvedValue({
      id: 'thread-123',
      title: 'Title',
      body: 'Body',
      date: new Date('2024-01-01T00:00:00.000Z'),
      username: 'owner',
      comments: [{
        id: 'comment-123',
        username: 'commenter',
        date: firstDate,
        content: 'sebuah comment',
        isDeleted: false,
        likeCount: 2,
        replies: [{
          id: 'reply-123',
          username: 'replier',
          date: secondDate,
          content: 'sebuah balasan',
          isDeleted: false,
        }],
      }],
    });
    const useCase = new GetThreadDetailUseCase({ forumRepository: repository });

    const result = await useCase.execute('thread-123');

    expect(repository.getThreadDetails).toHaveBeenCalledTimes(1);
    expect(result).toStrictEqual({
      id: 'thread-123',
      title: 'Title',
      body: 'Body',
      date: new Date('2024-01-01T00:00:00.000Z'),
      username: 'owner',
      comments: [{
        id: 'comment-123',
        username: 'commenter',
        date: firstDate,
        content: 'sebuah comment',
        likeCount: 2,
        replies: [{
          id: 'reply-123',
          content: 'sebuah balasan',
          date: secondDate,
          username: 'replier',
        }],
      }],
    });
  });
});
