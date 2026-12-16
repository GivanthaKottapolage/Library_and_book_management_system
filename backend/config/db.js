import mongoose from 'mongoose';

let gridFSBucket = null;

// Connect the Express backend to MongoDB and initialize GridFSBucket
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // Initialize GridFSBucket in the "covers" bucket (creates covers.files & covers.chunks)
    gridFSBucket = new mongoose.mongo.GridFSBucket(conn.connection.db, {
      bucketName: 'covers'
    });
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    // Exit the app with failure code 1 if database connection fails
    process.exit(1);
  }
};

// Return the active GridFSBucket instance
export const getGridFSBucket = () => {
  if (!gridFSBucket) {
    throw new Error('GridFSBucket is not initialized. Call connectDB() first.');
  }
  return gridFSBucket;
};

// Upload an in-memory file Buffer into MongoDB GridFS and return its ObjectId
export const uploadBufferToGridFS = (buffer, filename, contentType) => {
  return new Promise((resolve, reject) => {
    const bucket = getGridFSBucket();
    const uploadStream = bucket.openUploadStream(filename, {
      contentType
    });

    uploadStream.on('finish', () => {
      resolve(uploadStream.id);
    });

    uploadStream.on('error', (error) => {
      reject(error);
    });

    // Write the buffer and close the stream to store chunks in MongoDB
    uploadStream.end(buffer);
  });
};

export default connectDB;
