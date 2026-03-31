import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { errorHandler, notFoundHandler } from './middleware/error';
import authRoutes from './routes/auth.routes';
import carRoutes from './routes/car.routes';
import repairRoutes from './routes/repair.routes';
import materialRoutes from './routes/material.routes';
import customerRoutes from './routes/customer.routes';
import supplierRoutes from './routes/supplier.routes';
import employeeRoutes from './routes/employee.routes';
import stockRoutes from './routes/stock.routes';
import stockoutRoutes from './routes/stockout.routes';
import userRoutes from './routes/user.routes';
import roleRoutes from './routes/role.routes';
import permissionRoutes from './routes/permission.routes';
import auditRoutes from './routes/audit.routes';
import exportRoutes from './routes/export.routes';
import dispatchRoutes from './routes/dispatch.routes';
import inboundRoutes from './routes/inbound.routes';
import purchaseInboundRoutes from './routes/purchase-inbound.routes';
import checkRoutes from './routes/check.routes';
import outboundRoutes from './routes/outbound.routes';
import purchaseRoutes from './routes/purchase.routes';
import purchaseReturnRoutes from './routes/purchase-return.routes';
import salesRoutes from './routes/sales.routes';
import dictRoutes from './routes/dict.routes';
import paymentRoutes from './routes/payment.routes';
import financeRoutes from './routes/finance.routes';
import invoiceRoutes from './routes/invoice.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet());
app.use(cors());
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/roles', roleRoutes);
app.use('/api/v1/permissions', permissionRoutes);
app.use('/api/v1/cars', carRoutes);
app.use('/api/v1/repair-orders', repairRoutes);
app.use('/api/v1/materials', materialRoutes);
app.use('/api/v1/customers', customerRoutes);
app.use('/api/v1/suppliers', supplierRoutes);
app.use('/api/v1/employees', employeeRoutes);
app.use('/api/v1/stock', stockRoutes);
app.use('/api/v1/stockout', stockoutRoutes);
app.use('/api/v1/dispatches', dispatchRoutes);
app.use('/api/v1/inbound', inboundRoutes);
app.use('/api/v1/purchase-inbound', purchaseInboundRoutes);
app.use('/api/v1/check', checkRoutes);
app.use('/api/v1/outbound', outboundRoutes);
app.use('/api/v1/purchase', purchaseRoutes);
app.use('/api/v1/purchase-return', purchaseReturnRoutes);
app.use('/api/v1/sales', salesRoutes);
app.use('/api/v1/dict', dictRoutes);
app.use('/api/v1/audit', auditRoutes);
app.use('/api/v1/payment', paymentRoutes);
app.use('/api/v1/finance', financeRoutes);
app.use('/api/v1/invoice', invoiceRoutes);
app.use('/api/v1/export', exportRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;