import { AppState } from './types';

export const DEMO_DATA: AppState = {
  "books": [
    {
      "id": "book_001",
      "title": "The Road",
      "author": "Cormac McCarthy",
      "coverUrl": "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=400",
      "status": "Reading Now",
      "progress": {
        "current": 185,
        "total": 287,
        "unit": "pages"
      },
      "ratings": {
        "star": 4.5,
        "spice": 0
      },
      "meta": {
        "genre": "Post-Apocalyptic",
        "subGenre": "Dystopian",
        "format": "Physical",
        "priority": "Must-read",
        "source": "Borrowed - Library"
      },
      "dates": {
        "start": "2026-08-10",
        "returnDate": "2026-08-25",
        "publishDate": "2006-09-26",
        "targetFinish": "2026-08-28"
      },
      "economics": {
        "cost": 0
      },
      "notes": "Haunting prose. Testing the blue return alert pill on the calendar view.",
      "updatedAt": "2026-08-18T10:00:00Z"
    },
    {
      "id": "book_002",
      "title": "The House of the Spirits",
      "author": "Isabel Allende",
      "coverUrl": "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=400",
      "status": "Completed",
      "progress": {
        "current": 432,
        "total": 432,
        "unit": "pages"
      },
      "ratings": {
        "star": 5,
        "spice": 2
      },
      "meta": {
        "genre": "Magical Realism",
        "subGenre": "Historical Fiction",
        "format": "Digital",
        "priority": "Must-read",
        "source": "Owned - Purchased"
      },
      "dates": {
        "start": "2026-07-01",
        "finish": "2026-07-25",
        "publishDate": "1982-10-01"
      },
      "economics": {
        "cost": 14.99,
        "buyUrl": "https://amazon.com"
      },
      "notes": "Incredible generational saga.",
      "updatedAt": "2026-07-25T18:30:00Z"
    },
    {
      "id": "book_003",
      "title": "Project Hail Mary",
      "author": "Andy Weir",
      "coverUrl": "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=400",
      "status": "To Be Read",
      "progress": {
        "current": 0,
        "total": 496,
        "unit": "pages"
      },
      "ratings": {
        "star": 0,
        "spice": 0
      },
      "meta": {
        "genre": "Sci-Fi",
        "subGenre": "Hard Sci-Fi",
        "format": "Audio",
        "priority": "Must-read",
        "source": "Owned - Purchased"
      },
      "dates": {
        "publishDate": "2021-05-04"
      },
      "economics": {
        "cost": 22.5,
        "buyUrl": "https://audible.com"
      },
      "notes": "Next up on the reading queue.",
      "updatedAt": "2026-08-01T08:00:00Z"
    },
    {
      "id": "book_004",
      "title": "Babel",
      "author": "R.F. Kuang",
      "coverUrl": "https://images.unsplash.com/photo-1495640388908-05fa85288e61?auto=format&fit=crop&q=80&w=400",
      "status": "Wishlist",
      "progress": {
        "current": 0,
        "total": 544,
        "unit": "pages"
      },
      "ratings": {
        "star": 0,
        "spice": 1
      },
      "meta": {
        "genre": "Dark Academia",
        "subGenre": "Fantasy",
        "format": "Physical",
        "priority": "Interested",
        "source": "Owned - Gift"
      },
      "dates": {
        "publishDate": "2026-09-15"
      },
      "economics": {
        "cost": 18.99,
        "buyUrl": "https://bookshop.org"
      },
      "notes": "Testing upcoming release date orange pill on the calendar.",
      "updatedAt": "2026-08-05T14:20:00Z"
    },
    {
      "id": "book_005",
      "title": "A Court of Thorns and Roses",
      "author": "Sarah J. Maas",
      "coverUrl": "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&q=80&w=400",
      "status": "Didn't Finish",
      "progress": {
        "current": 120,
        "total": 416,
        "unit": "pages"
      },
      "ratings": {
        "star": 2.5,
        "spice": 4
      },
      "meta": {
        "genre": "Fantasy",
        "subGenre": "Romantasy",
        "format": "Digital",
        "priority": "Maybe",
        "source": "Owned - Purchased",
        "series": {
          "name": "ACOTAR",
          "index": 1,
          "total": 5
        }
      },
      "dates": {
        "start": "2026-06-01",
        "publishDate": "2015-05-05"
      },
      "economics": {
        "cost": 11.99
      },
      "notes": "Testing spice filter and series tagging mechanics.",
      "updatedAt": "2026-06-10T09:15:00Z"
    },
    {
      "id": "book_006",
      "title": "Fourth Wing",
      "author": "Rebecca Yarros",
      "coverUrl": "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=400",
      "status": "Reading Now",
      "progress": {
        "current": 310,
        "total": 517,
        "unit": "pages"
      },
      "ratings": {
        "star": 4.5,
        "spice": 3
      },
      "meta": {
        "genre": "Fantasy",
        "subGenre": "Romantasy",
        "format": "Digital",
        "priority": "Must-read",
        "source": "Owned - Purchased",
        "series": {
          "name": "The Empyrean",
          "index": 1,
          "total": 3
        }
      },
      "dates": {
        "start": "2026-08-12",
        "publishDate": "2023-05-02"
      },
      "economics": {
        "cost": 15.99
      },
      "notes": "Fast-paced dragon fantasy with high spice.",
      "updatedAt": "2026-08-17T21:00:00Z"
    },
    {
      "id": "book_007",
      "title": "Dune",
      "author": "Frank Herbert",
      "coverUrl": "https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&q=80&w=400",
      "status": "Completed",
      "progress": {
        "current": 688,
        "total": 688,
        "unit": "pages"
      },
      "ratings": {
        "star": 5,
        "spice": 0
      },
      "meta": {
        "genre": "Sci-Fi",
        "subGenre": "Space Opera",
        "format": "Physical",
        "priority": "Must-read",
        "source": "Owned - Purchased",
        "series": {
          "name": "Dune Saga",
          "index": 1,
          "total": 6
        }
      },
      "dates": {
        "start": "2026-05-10",
        "finish": "2026-06-14",
        "publishDate": "1965-08-01"
      },
      "economics": {
        "cost": 18
      },
      "notes": "Masterpiece worldbuilding. Re-read before part two movie.",
      "updatedAt": "2026-06-14T11:00:00Z"
    },
    {
      "id": "book_008",
      "title": "Tomorrow, and Tomorrow, and Tomorrow",
      "author": "Gabrielle Zevin",
      "coverUrl": "https://images.unsplash.com/photo-1476275466078-4007374efbbe?auto=format&fit=crop&q=80&w=400",
      "status": "Completed",
      "progress": {
        "current": 416,
        "total": 416,
        "unit": "pages"
      },
      "ratings": {
        "star": 4.5,
        "spice": 1
      },
      "meta": {
        "genre": "Contemporary",
        "subGenre": "Literary Fiction",
        "format": "Audio",
        "priority": "Interested",
        "source": "Borrowed - Library"
      },
      "dates": {
        "start": "2026-07-10",
        "finish": "2026-07-28",
        "publishDate": "2022-07-05"
      },
      "economics": {
        "cost": 0
      },
      "notes": "Great story about friendship and game development.",
      "updatedAt": "2026-07-28T16:45:00Z"
    },
    {
      "id": "book_009",
      "title": "The Seven Husbands of Evelyn Hugo",
      "author": "Taylor Jenkins Reid",
      "coverUrl": "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&q=80&w=400",
      "status": "Completed",
      "progress": {
        "current": 400,
        "total": 400,
        "unit": "pages"
      },
      "ratings": {
        "star": 4,
        "spice": 2
      },
      "meta": {
        "genre": "Historical Fiction",
        "subGenre": "Drama",
        "format": "Physical",
        "priority": "Interested",
        "source": "Owned - Purchased"
      },
      "dates": {
        "start": "2026-04-01",
        "finish": "2026-04-18",
        "publishDate": "2017-06-13"
      },
      "economics": {
        "cost": 16
      },
      "notes": "Very compelling old Hollywood aesthetic.",
      "updatedAt": "2026-04-18T20:00:00Z"
    },
    {
      "id": "book_010",
      "title": "Atomic Habits",
      "author": "James Clear",
      "coverUrl": "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=400",
      "status": "Completed",
      "progress": {
        "current": 320,
        "total": 320,
        "unit": "pages"
      },
      "ratings": {
        "star": 5,
        "spice": 0
      },
      "meta": {
        "genre": "Non-Fiction",
        "subGenre": "Self-Help",
        "format": "Digital",
        "priority": "Must-read",
        "source": "Owned - Purchased"
      },
      "dates": {
        "start": "2026-01-05",
        "finish": "2026-01-20",
        "publishDate": "2018-10-16"
      },
      "economics": {
        "cost": 12.99
      },
      "notes": "Essential system framework for daily routines.",
      "updatedAt": "2026-01-20T12:00:00Z"
    },
    {
      "id": "book_011",
      "title": "The Way of Kings",
      "author": "Brandon Sanderson",
      "coverUrl": "https://images.unsplash.com/photo-1463320726281-696a485928c7?auto=format&fit=crop&q=80&w=400",
      "status": "To Be Read",
      "progress": {
        "current": 0,
        "total": 1007,
        "unit": "pages"
      },
      "ratings": {
        "star": 0,
        "spice": 0
      },
      "meta": {
        "genre": "Fantasy",
        "subGenre": "Epic Fantasy",
        "format": "Physical",
        "priority": "Must-read",
        "source": "Owned - Purchased",
        "series": {
          "name": "The Stormlight Archive",
          "index": 1,
          "total": 5
        }
      },
      "dates": {
        "publishDate": "2010-08-31"
      },
      "economics": {
        "cost": 24.99
      },
      "notes": "Massive epic fantasy project planned for Q4.",
      "updatedAt": "2026-08-02T10:00:00Z"
    },
    {
      "id": "book_012",
      "title": "Iron Flame",
      "author": "Rebecca Yarros",
      "coverUrl": "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=400",
      "status": "Wishlist",
      "progress": {
        "current": 0,
        "total": 624,
        "unit": "pages"
      },
      "ratings": {
        "star": 0,
        "spice": 4
      },
      "meta": {
        "genre": "Fantasy",
        "subGenre": "Romantasy",
        "format": "Digital",
        "priority": "Interested",
        "source": "Owned - Purchased",
        "series": {
          "name": "The Empyrean",
          "index": 2,
          "total": 3
        }
      },
      "dates": {
        "publishDate": "2026-10-01"
      },
      "economics": {
        "cost": 16.99,
        "buyUrl": "https://amazon.com"
      },
      "notes": "Sequel to Fourth Wing.",
      "updatedAt": "2026-08-14T09:00:00Z"
    },
    {
      "id": "book_013",
      "title": "The Hobbit",
      "author": "J.R.R. Tolkien",
      "coverUrl": "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80&w=400",
      "status": "Completed",
      "progress": {
        "current": 310,
        "total": 310,
        "unit": "pages"
      },
      "ratings": {
        "star": 5,
        "spice": 0
      },
      "meta": {
        "genre": "Fantasy",
        "subGenre": "Classic Fantasy",
        "format": "Physical",
        "priority": "Must-read",
        "source": "Owned - Purchased",
        "series": {
          "name": "Middle-earth",
          "index": 0,
          "total": 4
        }
      },
      "dates": {
        "start": "2026-02-01",
        "finish": "2026-02-14",
        "publishDate": "1937-09-21"
      },
      "economics": {
        "cost": 14
      },
      "notes": "Classic comfort read.",
      "updatedAt": "2026-02-14T19:00:00Z"
    },
    {
      "id": "book_014",
      "title": "Yellowface",
      "author": "R.F. Kuang",
      "coverUrl": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=400",
      "status": "To Be Read",
      "progress": {
        "current": 0,
        "total": 320,
        "unit": "pages"
      },
      "ratings": {
        "star": 0,
        "spice": 0
      },
      "meta": {
        "genre": "Fiction",
        "subGenre": "Satire",
        "format": "Audio",
        "priority": "Maybe",
        "source": "Borrowed - Library"
      },
      "dates": {
        "publishDate": "2023-05-16"
      },
      "economics": {
        "cost": 0
      },
      "notes": "Audiobook hold expected soon.",
      "updatedAt": "2026-08-11T15:30:00Z"
    },
    {
      "id": "book_015",
      "title": "Demon Copperhead",
      "author": "Barbara Kingsolver",
      "coverUrl": "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&q=80&w=400",
      "status": "Reading Now",
      "progress": {
        "current": 95,
        "total": 560,
        "unit": "pages"
      },
      "ratings": {
        "star": 4,
        "spice": 1
      },
      "meta": {
        "genre": "Historical Fiction",
        "subGenre": "Literary Fiction",
        "format": "Physical",
        "priority": "Must-read",
        "source": "Borrowed - Library"
      },
      "dates": {
        "start": "2026-08-15",
        "returnDate": "2026-08-29",
        "publishDate": "2022-10-18"
      },
      "economics": {
        "cost": 0
      },
      "notes": "Pulitzer winner. Library loan active.",
      "updatedAt": "2026-08-18T11:15:00Z"
    },
    {
      "id": "book_016",
      "title": "The Atlas Six",
      "author": "Olivie Blake",
      "coverUrl": "https://images.unsplash.com/photo-1495640388908-05fa85288e61?auto=format&fit=crop&q=80&w=400",
      "status": "Didn't Finish",
      "progress": {
        "current": 140,
        "total": 384,
        "unit": "pages"
      },
      "ratings": {
        "star": 2,
        "spice": 1
      },
      "meta": {
        "genre": "Dark Academia",
        "subGenre": "Fantasy",
        "format": "Digital",
        "priority": "Maybe",
        "source": "Owned - Purchased",
        "series": {
          "name": "The Atlas",
          "index": 1,
          "total": 3
        }
      },
      "dates": {
        "start": "2026-03-01",
        "publishDate": "2022-03-01"
      },
      "economics": {
        "cost": 9.99
      },
      "notes": "Pacing didn't work for me.",
      "updatedAt": "2026-03-12T14:00:00Z"
    }
  ],
  "theme": "light",
  "driveSynced": false,
  "habitStreak": 18,
  "longestStreak": 18,
  "habitLogs": {
    "2026-08-01": {
      "amount": 25,
      "updatedAt": "2026-08-18T11:50:23.089Z"
    },
    "2026-08-02": {
      "amount": 30,
      "updatedAt": "2026-08-18T11:50:23.090Z"
    },
    "2026-08-03": {
      "amount": 20,
      "updatedAt": "2026-08-18T11:50:23.090Z"
    },
    "2026-08-04": {
      "amount": 25,
      "updatedAt": "2026-08-18T11:50:23.090Z"
    },
    "2026-08-05": {
      "amount": 35,
      "updatedAt": "2026-08-18T11:50:23.090Z"
    },
    "2026-08-06": {
      "amount": 15,
      "updatedAt": "2026-08-18T11:50:23.090Z"
    },
    "2026-08-07": {
      "amount": 25,
      "updatedAt": "2026-08-18T11:50:23.090Z"
    },
    "2026-08-08": {
      "amount": 40,
      "updatedAt": "2026-08-18T11:50:23.090Z"
    },
    "2026-08-09": {
      "amount": 25,
      "updatedAt": "2026-08-18T11:50:23.090Z"
    },
    "2026-08-10": {
      "amount": 30,
      "updatedAt": "2026-08-18T11:50:23.090Z"
    },
    "2026-08-11": {
      "amount": 25,
      "updatedAt": "2026-08-18T11:50:23.090Z"
    },
    "2026-08-12": {
      "amount": 40,
      "updatedAt": "2026-08-18T11:50:23.090Z"
    },
    "2026-08-13": {
      "amount": 20,
      "updatedAt": "2026-08-18T11:50:23.090Z"
    },
    "2026-08-14": {
      "amount": 25,
      "updatedAt": "2026-08-18T11:50:23.090Z"
    },
    "2026-08-15": {
      "amount": 35,
      "updatedAt": "2026-08-18T11:50:23.090Z"
    },
    "2026-08-16": {
      "amount": 30,
      "updatedAt": "2026-08-18T11:50:23.090Z"
    },
    "2026-08-17": {
      "amount": 25,
      "updatedAt": "2026-08-18T11:50:23.090Z"
    },
    "2026-08-18": {
      "amount": 25,
      "updatedAt": "2026-08-18T11:50:23.090Z"
    }
  },
  "challenge": {
    "dailyTarget": 25,
    "unit": "pages",
    "durationDays": 365,
    "startDate": "2026-01-01",
    "updatedAt": "2026-08-18T11:50:23.090Z"
  },
  "events": [],
  "syncStatus": "offline"
};
