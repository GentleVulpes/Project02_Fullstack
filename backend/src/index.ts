console.log("=================== O INDEX.TS COMEÇOU A RODAR! ===================");

import express from 'express';
import https from 'https';
import fs from 'fs';
import path from 'path';
import sanitizer from 'perfect-express-sanitizer';
import mongoose from 'mongoose';
import cors from 'cors';
import session from 'express-session';
import routes from './routes/routes';
import 'dotenv/config';
import { connectDatabase } from './config/database';
import { log } from 'console';
import { convertProcessSignalToExitCode } from 'util';

const app = express();
console.log('entrei');

if(!process.env.SESSION_SECRET) {
    throw new Error('session key not found!');
}
if(!process.env.PORT) {
    throw new Error('Port not found!');
}

// const sslOptions = {
//     key: fs.readFileSync(path.join(__dirname, 'certificates', 'key.pem')),
//     cert: fs.readFileSync(path.join(__dirname, 'certificates', 'cert.pem')),
// }

const keyPath = path.join(__dirname, 'certificates', 'key.pem');
const certPath = path.join(__dirname, 'certificates', 'cert.pem');

let sslOptions;

try {
    sslOptions = {
        key: fs.readFileSync(keyPath),
        cert: fs.readFileSync(certPath),
    };
} catch (error: any) {
    // process.stderr.write força a saída imediata no terminal antes do crash do Bash
    process.stderr.write(`\n❌ ERRO CRÍTICO AO LER OS CERTIFICADOS SSL:\n`);
    process.stderr.write(`Mensagem: ${error.message}\n`);
    process.stderr.write(`Tentou ler key em: ${keyPath}\n`);
    process.stderr.write(`Tentou ler cert em: ${certPath}\n\n`);
    process.exit(1);
}

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
    secure: true, 
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24,
    sameSite: 'lax',
    }
}));

app.set('trust proxy', 1);
app.use(express.json());
app.use(sanitizer.clean({
    xss: true,
    noSql: true,
    sql: true,
    sqlLevel: 5,
    noSqlLevel: 5,
    sanitizeKeys: true,
}));

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));
app.use(routes);

connectDatabase().then(() => {
    console.log(process.env.PORT)
    https.createServer(sslOptions, app).listen(process.env.PORT, () => {
        console.log(`Server connected using https at port ${process.env.PORT}`)
    });
}).catch((error) => {
    if(error instanceof Error){
        console.log(error.message);
    }
})
