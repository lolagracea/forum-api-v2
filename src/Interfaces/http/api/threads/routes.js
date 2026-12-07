import express from 'express';
import AuthenticationTokenManager from '../../../../Applications/security/AuthenticationTokenManager.js';
import AuthenticationError from '../../../../Commons/exceptions/AuthenticationError.js';

const createThreadsRouter = (handler, container) => {
  const router = express.Router();
  const authenticate = async (req, res, next) => {
    try {
      const authorization = req.headers.authorization || '';
      const [scheme, token] = authorization.split(' ');
      if (scheme !== 'Bearer' || !token) {
        throw new AuthenticationError('Missing authentication');
      }
      const tokenManager = container.getInstance(AuthenticationTokenManager.name);
      await tokenManager.verifyAccessToken(token);
      req.auth = await tokenManager.decodePayload(token);
      if (!req.auth || !req.auth.id) {
        throw new AuthenticationError('invalid authentication');
      }
      next();
    } catch (error) {
      next(error);
    }
  };

  router.post('/', authenticate, handler.postThreadHandler);
  router.get('/:threadId', handler.getThreadHandler);
  router.post('/:threadId/comments', authenticate, handler.postCommentHandler);
  router.delete('/:threadId/comments/:commentId', authenticate, handler.deleteCommentHandler);
  router.post('/:threadId/comments/:commentId/replies', authenticate, handler.postReplyHandler);
  router.delete(
    '/:threadId/comments/:commentId/replies/:replyId',
    authenticate,
    handler.deleteReplyHandler,
  );
  router.put(
    '/:threadId/comments/:commentId/likes',
    authenticate,
    handler.putCommentLikeHandler,
  );
  return router;
};

export default createThreadsRouter;
