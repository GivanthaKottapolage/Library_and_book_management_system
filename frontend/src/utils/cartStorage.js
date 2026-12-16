const GUEST_CART_KEY = 'guest_rental_cart';

// Read guest cart array from localStorage
export const getGuestCart = () => {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    return [];
  }
};

// Save guest cart array to localStorage
export const saveGuestCart = (items) => {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
};

// Add a book + selectedFormat to guest cart (increments quantity if already present)
export const addToGuestCart = (book, selectedFormat, quantity = 1) => {
  const items = getGuestCart();
  const existingIndex = items.findIndex(
    (item) => item.bookId === book._id && item.selectedFormat === selectedFormat
  );

  if (existingIndex !== -1) {
    items[existingIndex].quantity += quantity;
  } else {
    items.push({
      bookId: book._id,
      selectedFormat,
      quantity,
      book: {
        _id: book._id,
        title: book.title,
        author: book.author,
        category: book.category,
        availableCopies: book.availableCopies,
        coverImageId: book.coverImageId
      }
    });
  }

  saveGuestCart(items);
  return items;
};

// Update quantity of a guest cart item
export const updateGuestCartQuantity = (bookId, selectedFormat, quantity) => {
  const items = getGuestCart().map((item) => {
    if (item.bookId === bookId && item.selectedFormat === selectedFormat) {
      return { ...item, quantity };
    }
    return item;
  });

  saveGuestCart(items);
  return items;
};

// Remove an item from guest cart
export const removeFromGuestCart = (bookId, selectedFormat) => {
  const items = getGuestCart().filter(
    (item) => !(item.bookId === bookId && item.selectedFormat === selectedFormat)
  );

  saveGuestCart(items);
  return items;
};

// Clear guest cart from localStorage (called only after successful merge)
export const clearGuestCart = () => {
  localStorage.removeItem(GUEST_CART_KEY);
};
