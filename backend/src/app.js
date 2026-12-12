const express = require('express');
const cors = require('cors');

const authRoutes = require('./shared/auth/authRoutes');
const errorHandler = require('./shared/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);

app.use((req, res) => res.status(404).json({ message: 'Faqja nuk u gjet' }));
app.use(errorHandler);

module.exports = app;
