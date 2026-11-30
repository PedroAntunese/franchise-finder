import express from 'express';
import cors from 'cors';
import routes from './routes/index.js';
import naoEncontrada from './middlewares/naoEncontrada.js';
import errorHandler from './middlewares/errorHandler.js';

const app = express();

app.use(cors());
// Limite maior que o padrão (100 KB) porque os posts trazem até 5 fotos em base64.
app.use(express.json({ limit: '15mb' }));
app.use('/api', routes);
app.use(naoEncontrada);
app.use(errorHandler); // sempre por último

export default app;
