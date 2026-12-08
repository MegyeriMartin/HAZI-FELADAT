/*
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
*/
import express from 'express';
import path from 'path';
import cookieParser from 'cookie-parser';
import logger from 'morgan';
import { fileURLToPath } from 'url';
import  'dotenv/config';
import cors from 'cors';
import multer from 'multer';
import authRouter from './routes/auth.js';
import profileRouter from './routes/profile.js';
import { errorHandler } from './middleware/errorHandler.js';

//var indexRouter = require('./routes/index');
//var usersRouter = require('./routes/users');
import indexRouter from './routes/index.js';
import usersRouter from './routes/users.js';
import termekekRouter from './routes/termekek.js';

var app = express();

app.use(cors({
    origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
    credentials: true
}));  
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/termekek', termekekRouter);
app.use('/api/auth', authRouter);
app.use('/api/users', profileRouter);

app.use((req, res) => {
    res.status(404).json({ message: 'A kért végpont nem található.' });
});
app.use(errorHandler);

export default app;
