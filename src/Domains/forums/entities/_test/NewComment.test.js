import InvariantError from '../../../../Commons/exceptions/InvariantError.js';
import NewComment from '../NewComment.js';

describe('a NewComment entities', () => {
  it('should throw InvariantError when payload is not an object', () => {
    expect(() => new NewComment(undefined)).toThrowError(InvariantError);
    expect(() => new NewComment('sebuah comment')).toThrowError(InvariantError);
  });

  it('should throw InvariantError when payload did not contain needed property', () => {
    expect(() => new NewComment({})).toThrowError(InvariantError);
    expect(() => new NewComment({ content: '' }))
      .toThrowError('tidak dapat membuat komentar karena properti yang dibutuhkan tidak ada');
  });

  it('should throw InvariantError when payload did not meet data type specification', () => {
    expect(() => new NewComment({ content: 123 }))
      .toThrowError('content komentar harus berupa string');
  });

  it('should create newComment object correctly', () => {
    // Arrange
    const payload = { content: 'sebuah comment' };

    // Action
    const newComment = new NewComment(payload);

    // Assert
    expect(newComment).toBeInstanceOf(NewComment);
    expect(newComment.content).toEqual(payload.content);
    expect({ ...newComment }).toStrictEqual({ content: 'sebuah comment' });
  });
});
