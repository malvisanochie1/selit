// Photos used around the site. All come from Wikimedia Commons under free
// licences; the credits are listed on the photo credits page.

export type Photo = {
  src: string;
  alt: string;
  credit: { author: string; licence: string; source: string };
};

export const PHOTOS = {
  auth: {
    src: '/images/photos/auth.webp',
    alt: 'Students chatting outside a lecture hall',
    credit: {
      author: 'Haylad',
      licence: 'CC BY-SA 4.0',
      source:
        'https://commons.wikimedia.org/wiki/File:Students_of_the_University_OF_Ilorin._26.jpg',
    },
  },
  about: {
    src: '/images/photos/about.webp',
    alt: 'Students listening during a campus session',
    credit: {
      author: 'Linason Blessing',
      licence: 'CC BY-SA 4.0',
      source:
        'https://commons.wikimedia.org/wiki/File:Wikipedia_Awareness_Campaign_for_Library_and_information_science_students_in_Nigeria..._15.jpg',
    },
  },
  safety: {
    src: '/images/photos/safety.webp',
    alt: 'A busy open market with traders and buyers',
    credit: {
      author: 'Obedmakolo',
      licence: 'CC BY-SA 4.0',
      source: 'https://commons.wikimedia.org/wiki/File:Happy_trader_in_the_market.jpg',
    },
  },
  schools: {
    src: '/images/photos/schools.webp',
    alt: 'A university senate building in Nigeria',
    credit: {
      author: 'OtuNwachinemere',
      licence: 'CC BY-SA 4.0',
      source: 'https://commons.wikimedia.org/wiki/File:FUT.Minna_Senate_building_01.jpg',
    },
  },
  help: {
    src: '/images/photos/help.webp',
    alt: 'Hands using a smartphone',
    credit: {
      author: 'Oc\u00e9anos y dados',
      licence: 'CC0',
      source: 'https://commons.wikimedia.org/wiki/File:Smartphone_Use.jpg',
    },
  },
  sell: {
    src: '/images/photos/sell.webp',
    alt: 'Students celebrating after their final project defence',
    credit: {
      author: 'Iambeliever',
      licence: 'CC BY-SA 4.0',
      source:
        'https://commons.wikimedia.org/wiki/File:Nigerian_students_after_a_successful_Bsc_project_defense.jpg',
    },
  },
  mattress: {
    src: '/images/photos/mattress.webp',
    alt: 'A mattress on a bed frame',
    credit: {
      author: 'Famartin',
      licence: 'CC BY-SA 4.0',
      source:
        'https://commons.wikimedia.org/wiki/File:2022-08-19_12_28_06_King-size_Caitbrook_Gray_Full_Storage_Bed_with_a_Medium_to_Firm_Luxury_Cooling_Beautyrest_Black_mattress_in_the_master_bedroom_of_a_house_along_Aquetong_Lane_in_the_Mountainview_section_of_Ewing_Township,_Mercer_County,_New_Jersey.jpg',
    },
  },
  room: {
    src: '/images/photos/room.webp',
    alt: 'A clean, bright bedroom',
    credit: {
      author: 'Chris Olszewski',
      licence: 'CC BY-SA 4.0',
      source:
        'https://commons.wikimedia.org/wiki/File:Bedroom,_Interior_of_apartment_in_Brisbane,_2025,_01.jpg',
    },
  },
} satisfies Record<string, Photo>;

export const CATEGORY_PHOTOS: Record<string, Photo> = {
  'hostel-items': {
    src: '/images/categories/hostel-items.webp',
    alt: 'A student hostel room',
    credit: {
      author: 'Prateek Karandikar',
      licence: 'CC BY-SA 4.0',
      source: 'https://commons.wikimedia.org/wiki/File:IITB_Hostel_room_in_hostel_1.JPG',
    },
  },
  furniture: {
    src: '/images/categories/furniture.webp',
    alt: 'A small table and chairs',
    credit: {
      author: 'Dietmar Rabich',
      licence: 'CC BY-SA 4.0',
      source: 'https://commons.wikimedia.org/wiki/File:Santorin_(GR),_Fira_--_2017_--_2598.jpg',
    },
  },
  'kitchen-items': {
    src: '/images/categories/kitchen-items.webp',
    alt: 'A pot and kettle on a gas cooker',
    credit: {
      author: 'Infrogmation of New Orleans',
      licence: 'CC BY-SA 4.0',
      source:
        'https://commons.wikimedia.org/wiki/File:Home_kitchen_details_June_2023_-_Range_with_pot_and_kettle.jpg',
    },
  },
  electronics: {
    src: '/images/categories/electronics.webp',
    alt: 'A laptop on a desk',
    credit: {
      author: 'freddie marriage fredmarriage',
      licence: 'CC0',
      source: 'https://commons.wikimedia.org/wiki/File:Laptop_on_desk_book_stacks_(Unsplash).jpg',
    },
  },
  phones: {
    src: '/images/categories/phones.webp',
    alt: 'A smartphone',
    credit: {
      author: 'Unknown author',
      licence: 'CC0',
      source:
        'https://commons.wikimedia.org/wiki/File:Smartphone-mobile-hand-technology-internet-finger.jpg',
    },
  },
  textbooks: {
    src: '/images/categories/textbooks.webp',
    alt: 'A stack of textbooks',
    credit: {
      author: 'Inayaysad',
      licence: 'CC BY-SA 4.0',
      source: 'https://commons.wikimedia.org/wiki/File:College_Textbooks.jpg',
    },
  },
  books: {
    src: '/images/categories/books.webp',
    alt: 'Shelves of books',
    credit: {
      author: 'Shixart1985',
      licence: 'CC BY 2.0',
      source: 'https://commons.wikimedia.org/wiki/File:Library_stacks_of_books_and_bookshelf.jpg',
    },
  },
  fashion: {
    src: '/images/categories/fashion.webp',
    alt: 'A pair of sneakers',
    credit: {
      author: 'Jacek Halicki',
      licence: 'CC BY-SA 4.0',
      source: 'https://commons.wikimedia.org/wiki/File:2023_Adidas_Yeezy_350_V2_EF2905_(1).jpg',
    },
  },
  'room-decor': {
    src: '/images/categories/room-decor.webp',
    alt: 'A desk lamp beside a laptop',
    credit: {
      author: 'Tatiana Lapina veila',
      licence: 'CC0',
      source: 'https://commons.wikimedia.org/wiki/File:Laptop_and_lamp_on_table_(Unsplash).jpg',
    },
  },
  sports: {
    src: '/images/categories/sports.webp',
    alt: 'A bicycle',
    credit: {
      author: 'DeFacto',
      licence: 'CC BY-SA 4.0',
      source:
        'https://commons.wikimedia.org/wiki/File:Raleigh_lady%27s_loop_frame_bicycle_1930s.jpg',
    },
  },
  other: {
    src: '/images/categories/other.webp',
    alt: 'An acoustic guitar',
    credit: {
      author: 'Elmschrat',
      licence: 'CC BY-SA 4.0',
      source: 'https://commons.wikimedia.org/wiki/File:00_Walden_Acoustic_Guitar_D310e_01.jpg',
    },
  },
};

export const ALL_PHOTOS: Photo[] = [...Object.values(PHOTOS), ...Object.values(CATEGORY_PHOTOS)];
