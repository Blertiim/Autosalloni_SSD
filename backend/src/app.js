const express = require('express');
const cors = require('cors');

const errorHandler = require('./shared/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.use((req, res) => res.status(404).json({ message: 'Faqja nuk u gjet' }));
app.use(errorHandler);

module.exports = app;
