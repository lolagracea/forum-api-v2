import ClientError from '../../Commons/exceptions/ClientError.js';
import DomainErrorTranslator from '../../Commons/exceptions/DomainErrorTranslator.js';

const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const translatedError = DomainErrorTranslator.translate(error);

  // penanganan client error secara internal
  if (translatedError instanceof ClientError) {
    return res.status(translatedError.statusCode).json({
      status: 'fail',
      message: translatedError.message,
    });
  }

  // penanganan server error sesuai kebutuhan
  return res.status(500).json({
    status: 'error',
    message: 'terjadi kegagalan pada server kami',
  });
};

export default errorHandler;
