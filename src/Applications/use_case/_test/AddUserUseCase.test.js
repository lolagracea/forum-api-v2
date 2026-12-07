import { vi } from 'vitest';
import RegisterUser from '../../../Domains/users/entities/RegisterUser.js';
import UserRepository from '../../../Domains/users/UserRepository.js';
import PasswordHash from '../../security/PasswordHash.js';
import AddUserUseCase from '../AddUserUseCase.js';

describe('AddUserUseCase', () => {
  /**
   * Menguji apakah use case mampu mengoskestrasikan langkah demi langkah dengan benar.
   */
  it('should orchestrating the add user action correctly', async () => {
    // Arrange
    const useCasePayload = {
      username: 'dicoding',
      password: 'secret',
      fullname: 'Dicoding Indonesia',
    };

    /** creating dependency of use case */
    const mockUserRepository = new UserRepository();
    const mockPasswordHash = new PasswordHash();

    // sentinel: use case must pass the repository result through untouched
    const repositoryResult = Symbol('registered user');

    /** mocking needed function */
    mockUserRepository.verifyAvailableUsername = vi.fn()
      .mockImplementation(() => Promise.resolve());
    mockPasswordHash.hash = vi.fn()
      .mockImplementation(() => Promise.resolve('encrypted_password'));
    mockUserRepository.addUser = vi.fn()
      .mockImplementation(() => Promise.resolve(repositoryResult));

    /** creating use case instance */
    const getUserUseCase = new AddUserUseCase({
      userRepository: mockUserRepository,
      passwordHash: mockPasswordHash,
    });

    // Action
    const registeredUser = await getUserUseCase.execute(useCasePayload);

    // Assert
    expect(mockUserRepository.verifyAvailableUsername).toBeCalledWith(useCasePayload.username);
    expect(mockPasswordHash.hash).toBeCalledWith(useCasePayload.password);
    expect(mockUserRepository.addUser).toBeCalledWith(new RegisterUser({
      username: useCasePayload.username,
      password: 'encrypted_password',
      fullname: useCasePayload.fullname,
    }));

    // username availability is checked before anything is persisted
    expect(mockUserRepository.verifyAvailableUsername.mock.invocationCallOrder[0])
      .toBeLessThan(mockUserRepository.addUser.mock.invocationCallOrder[0]);

    expect(registeredUser).toBe(repositoryResult);
  });

  it('should not hash password nor persist user when username is unavailable', async () => {
    const mockUserRepository = new UserRepository();
    const mockPasswordHash = new PasswordHash();

    mockUserRepository.verifyAvailableUsername = vi.fn()
      .mockImplementation(() => Promise.reject(new Error('username tidak tersedia')));
    mockPasswordHash.hash = vi.fn();
    mockUserRepository.addUser = vi.fn();

    const addUserUseCase = new AddUserUseCase({
      userRepository: mockUserRepository,
      passwordHash: mockPasswordHash,
    });

    await expect(addUserUseCase.execute({
      username: 'dicoding',
      password: 'secret',
      fullname: 'Dicoding Indonesia',
    })).rejects.toThrow('username tidak tersedia');

    expect(mockPasswordHash.hash).not.toBeCalled();
    expect(mockUserRepository.addUser).not.toBeCalled();
  });
});
