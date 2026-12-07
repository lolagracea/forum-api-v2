import { vi } from 'vitest';
import errorHandler from '../errorHandler.js';
import InvariantError from '../../../Commons/exceptions/InvariantError.js';

const createResponse = ({ headersSent = false } = {}) => {
  const res = { headersSent, status: vi.fn(), json: vi.fn() };
  res.status.mockReturnValue(res);
  return res;
};

describe('errorHandler middleware', () => {
  it('should delegate to express when the response has already been sent', () => {
    const res = createResponse({ headersSent: true });
    const next = vi.fn();
    const error = new Error('too late');

    errorHandler(error, {}, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });

  it('should translate a client error into its own status code', () => {
    const res = createResponse();
    const next = vi.fn();

    errorHandler(new InvariantError('payload tidak lengkap'), {}, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      status: 'fail',
      message: 'payload tidak lengkap',
    });
  });

  it('should hide an unexpected error behind a 500 response', () => {
    const res = createResponse();
    const next = vi.fn();

    errorHandler(new Error('boom'), {}, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      status: 'error',
      message: 'terjadi kegagalan pada server kami',
    });
  });
});
