const express = require('express');
const cors = require('cors');

const authRoutes = require('./shared/auth/authRoutes');
const requireAuth = require('./shared/auth/authMiddleware');
const errorHandler = require('./shared/errorHandler');
const inventoryRoutes = require('./presentation/inventory/inventoryRoutes');
const customerRoutes = require('./presentation/customers/customerRoutes');
const salesRoutes = require('./presentation/sales/salesRoutes');
const serviceRoutes = require('./presentation/service/serviceRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/vehicles', requireAuth, inventoryRoutes);
app.use('/api/customers', requireAuth, customerRoutes);
app.use('/api/sales', requireAuth, salesRoutes);
app.use('/api/service-orders', requireAuth, serviceRoutes);

app.use((req, res) => res.status(404).json({ message: 'Faqja nuk u gjet' }));
app.use(errorHandler);

module.exports = app;
