/* istanbul ignore file */

import { createContainer } from 'instances-container';

// external agency
import { nanoid } from 'nanoid';
import bcrypt from 'bcrypt';
import pool from './database/postgres/pool.js';
import jwt from 'jsonwebtoken';

// service (repository, helper, manager, etc)
import UserRepository from '../Domains/users/UserRepository.js';
import PasswordHash from '../Applications/security/PasswordHash.js';
import UserRepositoryPostgres from './repository/UserRepositoryPostgres.js';
import BcryptPasswordHash from './security/BcryptPasswordHash.js';

// use case
import AddUserUseCase from '../Applications/use_case/AddUserUseCase.js';
import AuthenticationTokenManager from '../Applications/security/AuthenticationTokenManager.js';
import JwtTokenManager from './security/JwtTokenManager.js';
import LoginUserUseCase from '../Applications/use_case/LoginUserUseCase.js';
import AuthenticationRepository from '../Domains/authentications/AuthenticationRepository.js';
import AuthenticationRepositoryPostgres from './repository/AuthenticationRepositoryPostgres.js';
import LogoutUserUseCase from '../Applications/use_case/LogoutUserUseCase.js';
import RefreshAuthenticationUseCase from '../Applications/use_case/RefreshAuthenticationUseCase.js';
import ForumRepository from '../Domains/forums/ForumRepository.js';
import ForumRepositoryPostgres from './repository/ForumRepositoryPostgres.js';
import AddThreadUseCase from '../Applications/use_case/AddThreadUseCase.js';
import AddCommentUseCase from '../Applications/use_case/AddCommentUseCase.js';
import DeleteCommentUseCase from '../Applications/use_case/DeleteCommentUseCase.js';
import AddReplyUseCase from '../Applications/use_case/AddReplyUseCase.js';
import DeleteReplyUseCase from '../Applications/use_case/DeleteReplyUseCase.js';
import GetThreadDetailUseCase from '../Applications/use_case/GetThreadDetailUseCase.js';
import ToggleCommentLikeUseCase from '../Applications/use_case/ToggleCommentLikeUseCase.js';

// creating container
const container = createContainer();

// registering services and repository
container.register([
  {
    key: UserRepository.name,
    Class: UserRepositoryPostgres,
    parameter: {
      dependencies: [
        {
          concrete: pool,
        },
        {
          concrete: nanoid,
        },
      ],
    },
  },
  {
    key: AuthenticationRepository.name,
    Class: AuthenticationRepositoryPostgres,
    parameter: {
      dependencies: [
        {
          concrete: pool,
        },
      ],
    },
  },
  {
    key: PasswordHash.name,
    Class: BcryptPasswordHash,
    parameter: {
      dependencies: [
        {
          concrete: bcrypt,
        },
      ],
    },
  },
  {
    key: AuthenticationTokenManager.name,
    Class: JwtTokenManager,
    parameter: {
      dependencies: [
        {
          concrete: jwt
        }
      ],
    },
  },
  {
    key: ForumRepository.name,
    Class: ForumRepositoryPostgres,
    parameter: {
      dependencies: [
        { concrete: pool },
        { concrete: nanoid },
      ],
    },
  },
]);

// registering use cases
container.register([
  {
    key: AddUserUseCase.name,
    Class: AddUserUseCase,
    parameter: {
      injectType: 'destructuring',
      dependencies: [
        {
          name: 'userRepository',
          internal: UserRepository.name,
        },
        {
          name: 'passwordHash',
          internal: PasswordHash.name,
        },
      ],
    },
  },
  {
    key: LoginUserUseCase.name,
    Class: LoginUserUseCase,
    parameter: {
      injectType: 'destructuring',
      dependencies: [
        {
          name: 'userRepository',
          internal: UserRepository.name,
        },
        {
          name: 'authenticationRepository',
          internal: AuthenticationRepository.name,
        },
        {
          name: 'authenticationTokenManager',
          internal: AuthenticationTokenManager.name,
        },
        {
          name: 'passwordHash',
          internal: PasswordHash.name,
        },
      ],
    },
  },
  {
    key: LogoutUserUseCase.name,
    Class: LogoutUserUseCase,
    parameter: {
      injectType: 'destructuring',
      dependencies: [
        {
          name: 'authenticationRepository',
          internal: AuthenticationRepository.name,
        },
      ],
    },
  },
  {
    key: RefreshAuthenticationUseCase.name,
    Class: RefreshAuthenticationUseCase,
    parameter: {
      injectType: 'destructuring',
      dependencies: [
        {
          name: 'authenticationRepository',
          internal: AuthenticationRepository.name,
        },
        {
          name: 'authenticationTokenManager',
          internal: AuthenticationTokenManager.name,
        },
      ],
    },
  },
  ...[
    AddThreadUseCase,
    AddCommentUseCase,
    DeleteCommentUseCase,
    AddReplyUseCase,
    DeleteReplyUseCase,
    GetThreadDetailUseCase,
    ToggleCommentLikeUseCase,
  ].map((UseCase) => ({
    key: UseCase.name,
    Class: UseCase,
    parameter: {
      injectType: 'destructuring',
      dependencies: [
        { name: 'forumRepository', internal: ForumRepository.name },
      ],
    },
  })),
]);

export default container;
