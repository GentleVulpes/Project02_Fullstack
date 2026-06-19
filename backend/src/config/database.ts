import mongoose from 'mongoose';

export const connectDatabase = async (): Promise<void> => {

    
  if (!process.env.DB_URL) {
    throw new Error('Invalid database url');
  }


  const connectionOptions: mongoose.ConnectOptions = {
    maxPoolSize: 10,
    minPoolSize: 2,            
    socketTimeoutMS: 45000,      
    serverSelectionTimeoutMS: 5000 
  };

  try {
    await mongoose.connect(process.env.DB_URL, connectionOptions);
    console.log("Database is connected");
  } catch (error) {
    console.error("Database connection failed:", error);
    throw error;
  }
};