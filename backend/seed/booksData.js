// 22 demo books covering Fiction, Non-Fiction (biographies & self-help), Academic (textbooks), and Comics
const booksData = [
  {
    title: 'The Midnight Library',
    author: 'Matt Haig',
    description: 'A novel about a library between life and death where every book offers a chance to try another life you could have lived.',
    category: 'Fiction',
    formats: ['Hardcover', 'Paperback', 'E-Book'],
    availableCopies: 5
  },
  {
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    description: 'A classic American novel exploring justice, empathy, and moral courage in the Deep South through young Scout Finch.',
    category: 'Fiction',
    formats: ['Hardcover', 'Paperback'],
    availableCopies: 4
  },
  {
    title: '1984',
    author: 'George Orwell',
    description: 'A dystopian novel following Winston Smith inside a totalitarian regime of surveillance, censorship, and thought control.',
    category: 'Fiction',
    formats: ['Paperback', 'E-Book'],
    availableCopies: 6
  },
  {
    title: 'The Hobbit',
    author: 'J.R.R. Tolkien',
    description: 'Bilbo Baggins is swept into an epic quest across Middle-earth to reclaim a dwarf kingdom guarded by Smaug the dragon.',
    category: 'Fiction',
    formats: ['Hardcover', 'Paperback', 'E-Book'],
    availableCopies: 3
  },
  {
    title: 'Project Hail Mary',
    author: 'Andy Weir',
    description: 'A lone astronaut wakes up on a spacecraft light-years from home with no memory and must use science to save Earth.',
    category: 'Fiction',
    formats: ['Hardcover', 'E-Book'],
    availableCopies: 0
  },
  {
    title: 'Dune',
    author: 'Frank Herbert',
    description: 'An epic science-fiction novel set on the desert planet Arrakis, blending politics, ecology, and destiny.',
    category: 'Fiction',
    formats: ['Paperback'],
    availableCopies: 4
  },
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    description: 'A practical self-help guide showing how tiny daily changes compound into remarkable long-term habits and results.',
    category: 'Non-Fiction',
    formats: ['Hardcover', 'Paperback', 'E-Book'],
    availableCopies: 7
  },
  {
    title: 'Steve Jobs',
    author: 'Walter Isaacson',
    description: 'An authorized biography of Apple co-founder Steve Jobs, detailing his creativity, leadership, and technological breakthroughs.',
    category: 'Non-Fiction',
    formats: ['Hardcover', 'Paperback'],
    availableCopies: 3
  },
  {
    title: 'Educated',
    author: 'Tara Westover',
    description: 'A powerful memoir about a woman raised in an isolated survivalist family who pursues self-education all the way to Cambridge.',
    category: 'Non-Fiction',
    formats: ['Paperback', 'E-Book'],
    availableCopies: 4
  },
  {
    title: 'The 7 Habits of Highly Effective People',
    author: 'Stephen R. Covey',
    description: 'A timeless self-help book presenting a principle-centered approach to personal effectiveness and leadership.',
    category: 'Non-Fiction',
    formats: ['Paperback', 'E-Book'],
    availableCopies: 5
  },
  {
    title: 'Sapiens: A Brief History of Humankind',
    author: 'Yuval Noah Harari',
    description: 'A sweeping history exploring how Homo sapiens evolved from hunter-gatherers into the dominant species on Earth.',
    category: 'Non-Fiction',
    formats: ['Hardcover', 'E-Book'],
    availableCopies: 2
  },
  {
    title: 'Deep Work',
    author: 'Cal Newport',
    description: 'Self-help strategies for cultivating focused, distraction-free concentration in a noisy digital world.',
    category: 'Non-Fiction',
    formats: ['E-Book'],
    availableCopies: 8
  },
  {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    description: 'An essential software engineering textbook teaching how to write readable, maintainable, and testable code.',
    category: 'Academic',
    formats: ['Paperback', 'E-Book'],
    availableCopies: 5
  },
  {
    title: 'Introduction to Algorithms',
    author: 'Thomas H. Cormen',
    description: 'A comprehensive computer science textbook covering data structures, sorting, graph algorithms, and complexity analysis.',
    category: 'Academic',
    formats: ['Hardcover'],
    availableCopies: 2
  },
  {
    title: 'Eloquent JavaScript',
    author: 'Marijn Haverbeke',
    description: 'A modern programming textbook covering JavaScript fundamentals, asynchronous code, Node.js, and browser programming.',
    category: 'Academic',
    formats: ['Paperback', 'E-Book'],
    availableCopies: 6
  },
  {
    title: 'Database System Concepts',
    author: 'Abraham Silberschatz',
    description: 'An academic textbook explaining relational databases, SQL, indexing, transactions, and distributed storage systems.',
    category: 'Academic',
    formats: ['Hardcover', 'Paperback'],
    availableCopies: 0
  },
  {
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    description: 'An in-depth engineering textbook on scalability, reliability, replication, and modern distributed data systems.',
    category: 'Academic',
    formats: ['Paperback', 'E-Book'],
    availableCopies: 3
  },
  {
    title: 'Spider-Man: Blue',
    author: 'Jeph Loeb',
    description: 'A heartfelt comic book story reflecting on Peter Parker and Gwen Stacy during his early days as Spider-Man.',
    category: 'Comics',
    formats: ['Hardcover', 'Paperback'],
    availableCopies: 4
  },
  {
    title: 'Batman: Year One',
    author: 'Frank Miller',
    description: 'An iconic comic book chronicling Bruce Wayne and Lieutenant James Gordon during Batman’s first year in Gotham City.',
    category: 'Comics',
    formats: ['Paperback', 'E-Book'],
    availableCopies: 5
  },
  {
    title: 'Watchmen',
    author: 'Alan Moore',
    description: 'A landmark graphic novel set in an alternate Cold War timeline where retired masked vigilantes uncover a dark conspiracy.',
    category: 'Comics',
    formats: ['Hardcover', 'Paperback', 'E-Book'],
    availableCopies: 3
  },
  {
    title: 'Ms. Marvel: No Normal',
    author: 'G. Willow Wilson',
    description: 'A fun superhero comic following teenager Kamala Khan as she discovers shapeshifting powers in Jersey City.',
    category: 'Comics',
    formats: ['Paperback', 'E-Book'],
    availableCopies: 6
  },
  {
    title: 'Persepolis',
    author: 'Marjane Satrapi',
    description: 'An autobiographical graphic novel depicting a young girl’s coming of age in Iran during the Islamic Revolution.',
    category: 'Comics',
    formats: ['Paperback'],
    availableCopies: 2
  }
];

export default booksData;
