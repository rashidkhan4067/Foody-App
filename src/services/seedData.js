export const categories = [
  { id: 'all', name: 'All', icon: '🍽️' },
  { id: 'pizza', name: 'Pizza', icon: '🍕' },
  { id: 'burgers', name: 'Burgers', icon: '🍔' },
  { id: 'sushi', name: 'Sushi', icon: '🍣' },
  { id: 'desi', name: 'Desi', icon: '🍛' },
  { id: 'drinks', name: 'Drinks', icon: '🥤' },
  { id: 'desserts', name: 'Desserts', icon: '🍰' },
];

export const restaurants = [
  {
    id: 'rest_1',
    name: 'Pizza & Co. Woodfired',
    rating: 4.8,
    deliveryTime: '15-25 min',
    minOrder: 10.00,
    cuisineType: 'pizza',
    cuisineLabel: 'Italian • Pizza',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
    featured: true,
    tags: ['50% OFF', 'Free Delivery'],
    menu: {
      starters: [
        {
          id: 'item_101',
          name: 'Cheesy Garlic Bread',
          description: 'Toasted artisan bread smothered in garlic butter and melted mozzarella.',
          price: 4.99,
          image: 'https://images.unsplash.com/photo-1573145959956-e9fa71b8ad48?auto=format&fit=crop&w=300&q=80',
        },
        {
          id: 'item_102',
          name: 'Mozzarella Sticks',
          description: 'Crispy, golden-fried mozzarella served with homemade marinara dip.',
          price: 6.49,
          image: 'https://images.unsplash.com/photo-1531749668029-2db88e4b76c0?auto=format&fit=crop&w=300&q=80',
        }
      ],
      mains: [
        {
          id: 'item_103',
          name: 'Signature Margherita',
          description: 'Fresh basil, heirloom tomatoes, buffalo mozzarella, and premium olive oil.',
          price: 11.99,
          image: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&w=300&q=80',
        },
        {
          id: 'item_104',
          name: 'Pepperoni Feast',
          description: 'Double portion of spicy Italian pepperoni with triple blend mozzarella cheese.',
          price: 14.99,
          image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=300&q=80',
        },
        {
          id: 'item_105',
          name: 'BBQ Smoked Chicken Pizza',
          description: 'Grilled chicken, caramelized red onions, fresh cilantro, and tangy BBQ base.',
          price: 15.99,
          image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=300&q=80',
        }
      ],
      drinks: [
        {
          id: 'item_106',
          name: 'Mexican Coca Cola',
          description: 'Chilled glass bottle cane sugar Coca-Cola.',
          price: 2.49,
          image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=300&q=80',
        },
        {
          id: 'item_107',
          name: 'Fresh Mint Lemonade',
          description: 'Hand-squeezed lemons blended with fresh mint leaves and ice.',
          price: 3.49,
          image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=300&q=80',
        }
      ],
      desserts: [
        {
          id: 'item_108',
          name: 'Classic Tiramisu',
          description: 'Ladyfingers soaked in espresso, layered with whipped mascarpone cheese.',
          price: 6.99,
          image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=300&q=80',
        }
      ]
    }
  },
  {
    id: 'rest_2',
    name: 'Burger & Co. Smash',
    rating: 4.6,
    deliveryTime: '20-30 min',
    minOrder: 8.00,
    cuisineType: 'burgers',
    cuisineLabel: 'American • Burgers',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
    featured: true,
    tags: ['Free Delivery', 'Trending'],
    menu: {
      starters: [
        {
          id: 'item_201',
          name: 'Truffle Parmesan Fries',
          description: 'Golden fries tossed in white truffle oil, grated parmesan, and fresh parsley.',
          price: 5.49,
          image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=300&q=80',
        },
        {
          id: 'item_202',
          name: 'Crispy Onion Rings',
          description: 'Beer-battered giant sweet onions, fried till crisp and served with spicy mayo.',
          price: 4.49,
          image: 'https://images.unsplash.com/photo-1639024471283-2bc7b38e73ef?auto=format&fit=crop&w=300&q=80',
        }
      ],
      mains: [
        {
          id: 'item_203',
          name: 'Classic Smash Burger',
          description: 'Double smashed beef patties, American cheese, house pickles, and secret burger sauce.',
          price: 10.99,
          image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=300&q=80',
        },
        {
          id: 'item_204',
          name: 'Smoked Bacon Cheese Burger',
          description: 'Angus beef patty, crispy applewood bacon, sharp cheddar, caramelized onions, BBQ sauce.',
          price: 13.99,
          image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=300&q=80',
        },
        {
          id: 'item_205',
          name: 'Buttermilk Spicy Crispy Chicken',
          description: 'Spicy seasoned fried chicken breast, coleslaw, pickles, and honey mustard on brioche.',
          price: 11.99,
          image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=300&q=80',
        }
      ],
      drinks: [
        {
          id: 'item_206',
          name: 'Thick Chocolate Milkshake',
          description: 'Made with premium Belgian chocolate ice cream and fresh whole milk.',
          price: 4.99,
          image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=300&q=80',
        }
      ],
      desserts: [
        {
          id: 'item_207',
          name: 'Warm Apple Pie',
          description: 'Baked apple pie with hints of cinnamon, served warm.',
          price: 4.99,
          image: 'https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=300&q=80',
        }
      ]
    }
  },
  {
    id: 'rest_3',
    name: 'Sushi Zen & Grill',
    rating: 4.9,
    deliveryTime: '30-40 min',
    minOrder: 15.00,
    cuisineType: 'sushi',
    cuisineLabel: 'Japanese • Sushi',
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80',
    featured: false,
    tags: ['Top Rated', '10% OFF'],
    menu: {
      starters: [
        {
          id: 'item_301',
          name: 'Garlic Butter Edamame',
          description: 'Steamed soy pods tossed in sea salt, toasted garlic, and soy glaze.',
          price: 4.49,
          image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=300&q=80',
        },
        {
          id: 'item_302',
          name: 'Traditional Miso Soup',
          description: 'Savory dashi broth with silken tofu cubes, wakame seaweed, and scallions.',
          price: 3.49,
          image: 'https://images.unsplash.com/photo-1607301401219-ac0c2400f065?auto=format&fit=crop&w=300&q=80',
        }
      ],
      mains: [
        {
          id: 'item_303',
          name: 'Salmon Nigiri Platter',
          description: '6 pieces of fresh, hand-sliced Atlantic salmon over seasoned sushi rice.',
          price: 16.99,
          image: 'https://images.unsplash.com/photo-1583623025817-d180a2221d0a?auto=format&fit=crop&w=300&q=80',
        },
        {
          id: 'item_304',
          name: 'Spicy Bluefin Tuna Roll',
          description: 'Minced spicy bluefin tuna, cucumber, topped with sriracha aioli and sesame.',
          price: 14.99,
          image: 'https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=300&q=80',
        },
        {
          id: 'item_305',
          name: 'Classic California Roll',
          description: 'Kani crab stick, fresh avocado, cucumber, rolled in toasted sesame seeds.',
          price: 12.99,
          image: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=300&q=80',
        }
      ],
      drinks: [
        {
          id: 'item_306',
          name: 'Iced Matcha Green Tea',
          description: 'Stone-ground green tea whisked over ice, unsweetened.',
          price: 3.99,
          image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=300&q=80',
        }
      ],
      desserts: [
        {
          id: 'item_307',
          name: 'Matcha Mochi Ice Cream',
          description: 'Sweet rice dough filled with premium green tea ice cream (3 pieces).',
          price: 5.49,
          image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=300&q=80',
        }
      ]
    }
  },
  {
    id: 'rest_4',
    name: 'Desi Dawat & Biryani',
    rating: 4.7,
    deliveryTime: '25-35 min',
    minOrder: 12.00,
    cuisineType: 'desi',
    cuisineLabel: 'South Asian • Curry',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
    featured: false,
    tags: ['Appetizing', 'Spicy'],
    menu: {
      starters: [
        {
          id: 'item_401',
          name: 'Crispy Samosa Platter',
          description: 'Four potato and pea stuffed flaky pastries served with sweet tamarind chutney.',
          price: 4.99,
          image: 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?auto=format&fit=crop&w=300&q=80',
        },
        {
          id: 'item_402',
          name: 'Chicken Tikka Skewers',
          description: 'Spiced yogurt marinated chicken cooked in a clay oven (4 skewers).',
          price: 8.99,
          image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=300&q=80',
        }
      ],
      mains: [
        {
          id: 'item_403',
          name: 'Royal Basmati Chicken Biryani',
          description: 'Saffron-infused long-grain basmati rice cooked with spiced tender chicken and herbs.',
          price: 13.99,
          image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=300&q=80',
        },
        {
          id: 'item_404',
          name: 'Butter Chicken & Butter Naan',
          description: 'Creamy tomato-onion sauce over tandoori chicken, served with fresh garlic butter naan.',
          price: 15.49,
          image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=300&q=80',
        },
        {
          id: 'item_405',
          name: 'Shahi Paneer Masala',
          description: 'Cottage cheese cubes cooked in a rich, buttery cashew nut and tomato gravy.',
          price: 12.99,
          image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=300&q=80',
        }
      ],
      drinks: [
        {
          id: 'item_406',
          name: 'Mango Lassi',
          description: 'Traditional sweet yogurt drink blended with fresh sweet Alphonso mangoes.',
          price: 3.49,
          image: 'https://images.unsplash.com/photo-1497534446932-c925b458314e?auto=format&fit=crop&w=300&q=80',
        }
      ],
      desserts: [
        {
          id: 'item_407',
          name: 'Warm Gulab Jamun',
          description: 'Deep-fried milk dumplings soaked in cardamom flavored sugar syrup (3 pieces).',
          price: 4.49,
          image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=300&q=80',
        }
      ]
    }
  },
  {
    id: 'rest_5',
    name: 'The Sweet Retreat',
    rating: 4.5,
    deliveryTime: '10-20 min',
    minOrder: 5.00,
    cuisineType: 'desserts',
    cuisineLabel: 'Desserts • Coffee',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
    featured: false,
    tags: ['Fastest', 'Sweet Deals'],
    menu: {
      starters: [
        {
          id: 'item_501',
          name: 'Classic Glazed Donut',
          description: 'Soft, fluffy ring donut with our signature sweet sugar glaze.',
          price: 2.99,
          image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=300&q=80',
        }
      ],
      mains: [
        {
          id: 'item_502',
          name: 'Belgium Waffles with Berries',
          description: 'Crispy warm waffles topped with fresh strawberries, blueberries, whipped cream and maple syrup.',
          price: 8.99,
          image: 'https://images.unsplash.com/photo-1562376502-6f769499c886?auto=format&fit=crop&w=300&q=80',
        },
        {
          id: 'item_503',
          name: 'Stuffed Nutella Crepe',
          description: 'Thin crepe loaded with rich hazelnut Nutella spread and fresh banana slices.',
          price: 7.99,
          image: 'https://images.unsplash.com/photo-1519676867240-f03562de8555?auto=format&fit=crop&w=300&q=80',
        }
      ],
      drinks: [
        {
          id: 'item_504',
          name: 'Caramel Macchiato',
          description: 'Rich espresso, steamed milk, and sweet vanilla syrup topped with caramel drizzle.',
          price: 4.99,
          image: 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=300&q=80',
        },
        {
          id: 'item_505',
          name: 'Nitro Cold Brew Coffee',
          description: 'Slow-steeped cold brew infused with nitrogen for a rich, creamy head.',
          price: 4.49,
          image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=300&q=80',
        }
      ],
      desserts: [
        {
          id: 'item_506',
          name: 'Double Chocolate Fudge Cake',
          description: 'Layered chocolate cake filled and iced with rich chocolate fudge icing.',
          price: 5.99,
          image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=300&q=80',
        }
      ]
    }
  }
];

export const popularDishes = [
  {
    id: 'item_104',
    name: 'Pepperoni Feast Pizza',
    restaurantId: 'rest_1',
    restaurantName: 'Pizza & Co. Woodfired',
    price: 14.99,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'item_203',
    name: 'Classic Smash Burger',
    restaurantId: 'rest_2',
    restaurantName: 'Burger & Co. Smash',
    price: 10.99,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'item_403',
    name: 'Royal Chicken Biryani',
    restaurantId: 'rest_4',
    restaurantName: 'Desi Dawat & Biryani',
    price: 13.99,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'item_303',
    name: 'Salmon Nigiri Platter',
    restaurantId: 'rest_3',
    restaurantName: 'Sushi Zen & Grill',
    price: 16.99,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1583623025817-d180a2221d0a?auto=format&fit=crop&w=300&q=80',
  }
];

export const heroBanners = [
  {
    id: 'banner_1',
    title: '50% OFF First Order',
    description: 'Use code FOODY50 and enjoy delicious meals at half the price!',
    code: 'FOODY50',
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80',
    color: '#FF4B3A'
  },
  {
    id: 'banner_2',
    title: 'Free Delivery Weekend',
    description: 'Order from any featured restaurant with zero delivery fees!',
    code: 'FREEDEL',
    image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=600&q=80',
    color: '#FF8A00'
  }
];
