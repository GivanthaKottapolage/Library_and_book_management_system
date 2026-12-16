import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB, { getGridFSBucket, uploadBufferToGridFS } from '../config/db.js';
import Book from '../models/Book.js';
import booksData from './booksData.js';

dotenv.config();

// Pick a cover color based on book category
const categoryColors = {
  Fiction: '#2563eb',
  'Non-Fiction': '#059669',
  Academic: '#7c3aed',
  Comics: '#dc2626'
};

// Escape XML special characters so SVG text always renders cleanly
const escapeXml = (text) => {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
};

// Wrap a long title into multiple lines so it fits nicely inside SVG <text>
const wrapTitleLines = (title, maxChars = 18) => {
  const words = title.split(' ');
  const lines = [];
  let currentLine = '';

  for (const word of words) {
    const next = currentLine ? `${currentLine} ${word}` : word;
    if (next.length > maxChars && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = next;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
};

// Generate a simple local SVG book cover image as a Buffer (no external URLs)
const createCoverSvgBuffer = (book) => {
  const bgColor = categoryColors[book.category] || '#334155';
  const titleLines = wrapTitleLines(book.title).map((line, index) => {
    const yPos = 155 + index * 30;
    return `<text x="150" y="${yPos}" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-size="22" font-weight="bold">${escapeXml(line)}</text>`;
  });
  const safeAuthor = escapeXml(book.author);
  const safeCategory = escapeXml(book.category.toUpperCase());

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="300" height="420" viewBox="0 0 300 420">
      <rect width="300" height="420" rx="12" fill="${bgColor}" />
      <rect x="18" y="18" width="264" height="384" rx="8" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="2" />
      <text x="150" y="65" text-anchor="middle" fill="#e2e8f0" font-family="Arial, sans-serif" font-size="14" font-weight="bold">${safeCategory}</text>
      ${titleLines.join('\n      ')}
      <text x="150" y="360" text-anchor="middle" fill="#f8fafc" font-family="Arial, sans-serif" font-size="16">${safeAuthor}</text>
    </svg>
  `.trim();

  return Buffer.from(svg, 'utf-8');
};

const seedBooks = async () => {
  try {
    await connectDB();

    // 1. Clear existing books and GridFS cover images so re-seeding stays clean
    await Book.deleteMany({});
    const bucket = getGridFSBucket();
    try {
      await bucket.drop();
    } catch (error) {
      // Ignore error if "covers" bucket does not exist yet
    }

    console.log('Cleared existing books and GridFS cover images...');

    // 2. Upload each book's cover image to GridFS and insert the Book document
    for (let i = 0; i < booksData.length; i += 1) {
      const bookItem = booksData[i];
      const coverBuffer = createCoverSvgBuffer(bookItem);
      const safeFileName = `cover-${i + 1}-${bookItem.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.svg`;

      const coverImageId = await uploadBufferToGridFS(coverBuffer, safeFileName, 'image/svg+xml');

      await Book.create({
        ...bookItem,
        coverImageId
      });
    }

    console.log(`Successfully seeded ${booksData.length} books with GridFS cover images!`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  }
};

seedBooks();
