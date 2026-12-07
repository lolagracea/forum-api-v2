import ThreadsHandler from './handler.js';
import createThreadsRouter from './routes.js';

export default (container) => {
  const handler = new ThreadsHandler(container);
  return createThreadsRouter(handler, container);
};
