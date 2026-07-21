const mongoose = require('mongoose');

// Reemplazar por tu URI de Mongo Atlas o local
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/entrega-final';

const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Mongo conectado correctamente');
  } catch (error) {
    console.error('Error al conectar a Mongo:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
