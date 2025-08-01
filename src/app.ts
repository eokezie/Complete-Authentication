import express, { Application } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';

import { corsOptions } from '@/libs/cors';
import config from '@/config';
import connectToDatabase from '@/database';
import v1Routes from '@/routes';
import limiter from '@/libs/express-rate-limit';

const db = config.MONGO_URI;

connectToDatabase({ db });

const app: Application = express();

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(helmet());
app.use(limiter);

app.use('/api/v1', v1Routes);

export { app };
