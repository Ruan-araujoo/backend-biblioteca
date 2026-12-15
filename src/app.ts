import express from 'express';
import 'express-async-errors';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { swaggerDocument } from './config/swagger';
import { routes } from './routes';
import { errorMiddleware } from './middlewares/error.middleware';

export const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const swaggerOptions = {
  customSiteTitle: 'Biblioteca Casa São Domingos Sávio • API Docs',
};

// Documentação Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, swaggerOptions));
app.get('/docs', (_req, res) => {
  res.redirect('/api-docs');
});

// Rota raiz amigável
app.get('/', (_req, res) => {
  res.status(200).json({
    projeto: 'Biblioteca Casa São Domingos Sávio • API REST',
    versao: '1.0.0',
    documentacaoSwagger: '/api-docs',
    statusEndpoint: '/api/health',
  });
});

// Montagem das rotas (com e sem prefixo /api)
app.use('/api', routes);
app.use('/', routes);

// Middleware centralizado de tratamento de erros
app.use(errorMiddleware);
