import InvariantError from '../../../../Commons/exceptions/InvariantError.js';
import NewThread from '../NewThread.js';

describe('a NewThread entities', () => {
  it('should throw InvariantError when payload is not an object', () => {
    expect(() => new NewThread(undefined)).toThrowError(InvariantError);
    expect(() => new NewThread('sebuah thread')).toThrowError(InvariantError);
  });

  it('should throw InvariantError when payload did not contain needed property', () => {
    expect(() => new NewThread({ title: 'sebuah thread' })).toThrowError(InvariantError);
    expect(() => new NewThread({ body: 'sebuah body thread' })).toThrowError(InvariantError);
    expect(() => new NewThread({ title: 'sebuah thread', body: '' }))
      .toThrowError('tidak dapat membuat thread baru karena properti yang dibutuhkan tidak ada');
  });

  it('should throw InvariantError when payload did not meet data type specification', () => {
    expect(() => new NewThread({ title: 123, body: 'sebuah body thread' }))
      .toThrowError('title dan body harus berupa string');
    expect(() => new NewThread({ title: 'sebuah thread', body: true }))
      .toThrowError('title dan body harus berupa string');
  });

  it('should create newThread object correctly', () => {
    // Arrange
    const payload = { title: 'sebuah thread', body: 'sebuah body thread' };

    // Action
    const newThread = new NewThread(payload);

    // Assert
    expect(newThread).toBeInstanceOf(NewThread);
    expect(newThread.title).toEqual(payload.title);
    expect(newThread.body).toEqual(payload.body);
    expect({ ...newThread }).toStrictEqual({
      title: 'sebuah thread', body: 'sebuah body thread',
    });
  });
});
