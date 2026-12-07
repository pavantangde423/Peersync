import dns from 'dns';
import mongoose from 'mongoose';

/**
 * Connect to MongoDB Atlas using MONGO_URI from environment variables.
 * Uses public DNS servers for SRV lookups when local DNS refuses SRV queries.
 */
export const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  if (mongoUri.startsWith('mongodb+srv://')) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }

  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB Atlas connected: ${conn.connection.host} (db: ${conn.connection.name})`);
  return conn;
};
