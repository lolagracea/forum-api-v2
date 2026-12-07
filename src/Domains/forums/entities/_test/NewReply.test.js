import InvariantError from '../../../../Commons/exceptions/InvariantError.js';
import NewReply from '../NewReply.js';

describe('a NewReply entities', () => {
  it('should throw InvariantError when payload is not an object', () => {
    expect(() => new NewReply(undefined)).toThrowError(InvariantError);
    expect(() => new NewReply('sebuah balasan')).toThrowError(InvariantError);
  });

  it('should throw InvariantError when payload did not contain needed property', () => {
    expect(() => new NewReply({})).toThrowError('tidak dapat membuat balasan karena properti yang dibutuhkan tidak ada');
    expect(() => new NewReply({ content: '' })).toThrowError(InvariantError);
  });

  it('should throw InvariantError when payload did not meet data type specification', () => {
    expect(() => new NewReply({ content: [] })).toThrowError('content balasan harus berupa string');
  });

  it('should create newReply object correctly', () => {
    // Arrange
    const payload = { content: 'sebuah balasan' };

    // Action
    const newReply = new NewReply(payload);

    // Assert
    expect(newReply).toBeInstanceOf(NewReply);
    expect(newReply.content).toEqual(payload.content);
    expect({ ...newReply }).toStrictEqual({ content: 'sebuah balasan' });
  });
});
