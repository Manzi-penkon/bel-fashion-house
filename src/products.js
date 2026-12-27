// =========================
// ORIGINAL BFH PRODUCT IMAGES
// =========================

import blackShirt from './assets/products/BFH/classic-black-shirt.png';
import whiteShirt from './assets/products/BFH/premium-white-shirt.png';
import handbag from './assets/products/BFH/elegant-handbag.png';
import sneakers from './assets/products/BFH/classic-sneakers.png';
import luxuryWatch from './assets/products/BFH/luxury-watch.png';


// =========================
// CLOTHES
// =========================

import tshirt from './assets/products/BFH/classic-tshirt.jpg';
import jeans from './assets/products/BFH/slim-fit-jeans.jpg';
import trousers from './assets/products/BFH/classic-trousers.jpg';
import jacket from './assets/products/BFH/fashion-jacket.jpg';


// =========================
// SHOES
// =========================

import formalShoes from './assets/products/BFH/formal-shoes.jpg';
import loafers from './assets/products/BFH/classic-loafers.jpg';
import boots from './assets/products/BFH/leather-boots.jpg';


// =========================
// BAGS
// =========================

import backpack from './assets/products/BFH/classic-backpack.jpg';
import crossbodyBag from './assets/products/BFH/crossbody-bag .jpg';
import travelBag from './assets/products/BFH/travel-bag.jpg';


// =========================
// WATCHES
// =========================

import classicWatch from './assets/products/BFH/classic-watch.jpg';
import casualWatch from './assets/products/BFH/casual-watch.jpg';


// =========================
// ADDITIONAL PRODUCT PHOTOS (previously unused)
// =========================

import blackLoafers from './assets/products/BFH/classic- black loafers.jpg';
import blackTshirt from './assets/products/BFH/classic- black tshirt .jpg';
import menCrossbodyBag from './assets/products/BFH/classic-men backpack.jpg';
import roseTrousers from './assets/products/BFH/classic-rose trousers.jpg';
import zippedBag from './assets/products/BFH/crossbody-zipped bag.jpg';
import rainJacket from './assets/products/BFH/fashion-rain jacket.jpg';
import formalBlackShoes from './assets/products/BFH/formal-black shoes.jpg';
import femaleLeatherShoes from './assets/products/BFH/leather-femaleboots.jpg';
import blueJeans from './assets/products/BFH/slim-fit- blue jeans.jpg';
import chocolateTravelBag from './assets/products/BFH/travel-chocolate bag.jpg';


// =========================
// PRODUCT LIST
// =========================

const products = [

  // ---------- CLOTHES ----------

  {
    id: 1,
    name: "Classic Black Shirt",
    category: "Clothes",
    price: 25000,
    image: blackShirt,
    description: "A stylish classic black shirt for everyday and formal wear."
  },

  {
    id: 2,
    name: "Premium White Shirt",
    category: "Clothes",
    price: 30000,
    image: whiteShirt,
    description: "A clean and elegant white shirt."
  },

  {
    id: 3,
    name: "Classic T-Shirt",
    category: "Clothes",
    price: 18000,
    image: tshirt,
    description: "A comfortable classic T-shirt for everyday wear."
  },

  {
    id: 4,
    name: "Slim Fit Jeans",
    category: "Clothes",
    price: 35000,
    image: jeans,
    description: "Modern slim fit jeans designed for comfort and style."
  },

  {
    id: 5,
    name: "Classic Trousers",
    category: "Clothes",
    price: 40000,
    image: trousers,
    description: "Smart trousers suitable for formal and casual occasions."
  },

  {
    id: 6,
    name: "Fashion Jacket",
    category: "Clothes",
    price: 60000,
    image: jacket,
    description: "A fashionable jacket that adds style to your outfit."
  },


  // ---------- SHOES ----------

  {
    id: 7,
    name: "Classic Sneakers",
    category: "Shoes",
    price: 45000,
    image: sneakers,
    description: "Comfortable sneakers for everyday style."
  },

  {
    id: 8,
    name: "Formal Shoes",
    category: "Shoes",
    price: 55000,
    image: formalShoes,
    description: "Elegant formal shoes for professional and special occasions."
  },

  {
    id: 9,
    name: "Classic Loafers",
    category: "Shoes",
    price: 50000,
    image: loafers,
    description: "Stylish loafers offering comfort and a refined appearance."
  },

  {
    id: 10,
    name: "Leather Boots",
    category: "Shoes",
    price: 70000,
    image: boots,
    description: "Durable boots designed for a bold and stylish look."
  },


  // ---------- BAGS ----------

  {
    id: 11,
    name: "Elegant Handbag",
    category: "Bags",
    price: 55000,
    image: handbag,
    description: "An elegant handbag designed to complete your outfit."
  },

  {
    id: 12,
    name: "Classic Backpack",
    category: "Bags",
    price: 45000,
    image: backpack,
    description: "A practical backpack for school, work and everyday use."
  },

  {
    id: 13,
    name: "Crossbody Bag",
    category: "Bags",
    price: 40000,
    image: crossbodyBag,
    description: "A compact crossbody bag perfect for everyday activities."
  },

  {
    id: 14,
    name: "Travel Bag",
    category: "Bags",
    price: 65000,
    image: travelBag,
    description: "A spacious travel bag for trips and weekend journeys."
  },


  // ---------- WATCHES ----------

  {
    id: 15,
    name: "Classic Watch",
    category: "Watches",
    price: 60000,
    image: classicWatch,
    description: "A timeless classic watch for an elegant appearance."
  },

  {
    id: 16,
    name: "Luxury Watch",
    category: "Watches",
    price: 75000,
    image: luxuryWatch,
    description: "A sophisticated watch for a refined look."
  },

  {
    id: 17,
    name: "Sport Watch",
    category: "Watches",
    price: 65000,
    // No sport-watch photo exists in assets yet. `null` = ProductCard renders
    // a branded "photo coming soon" placeholder instead of a broken image.
    image: null,
    description: "A modern sport watch designed for an active lifestyle."
  },

  {
    id: 18,
    name: "Casual Watch",
    category: "Watches",
    price: 50000,
    image: casualWatch,
    description: "A simple and stylish watch for everyday wear."
  },


  // ---------- ADDITIONAL PRODUCTS ----------

  {
    id: 19,
    name: "Classic Black Loafers",
    category: "Shoes",
    price: 50000,
    image: blackLoafers,
    description: "Black slip-on loafers for smart and casual outfits."
  },

  {
    id: 20,
    name: "Classic Black T-Shirt",
    category: "Clothes",
    price: 18000,
    image: blackTshirt,
    description: "A comfortable black T-shirt for everyday wear."
  },

  {
    id: 21,
    name: "Men's Crossbody Bag",
    category: "Bags",
    price: 45000,
    image: menCrossbodyBag,
    description: "A compact black crossbody bag with an adjustable strap."
  },

  {
    id: 22,
    name: "Classic Rose Trousers",
    category: "Clothes",
    price: 40000,
    image: roseTrousers,
    description: "Relaxed rose trousers with an elastic waistband for everyday style."
  },

  {
    id: 23,
    name: "Classic Zipped Backpack",
    category: "Bags",
    price: 50000,
    image: zippedBag,
    description: "A durable zipped backpack with a roomy main compartment."
  },

  {
    id: 24,
    name: "Fashion Rain Jacket",
    category: "Clothes",
    price: 60000,
    image: rainJacket,
    description: "A hooded rain jacket that adds comfort and style to rainy days."
  },

  {
    id: 25,
    name: "Formal Black Shoes",
    category: "Shoes",
    price: 55000,
    image: formalBlackShoes,
    description: "Polished black formal shoes for professional and special occasions."
  },

  {
    id: 26,
    name: "Women's Leather Shoes",
    category: "Shoes",
    price: 50000,
    image: femaleLeatherShoes,
    description: "Elegant pointed leather shoes for women in a soft gold tone."
  },

  {
    id: 27,
    name: "Slim Fit Blue Jeans",
    category: "Clothes",
    price: 35000,
    image: blueJeans,
    description: "Classic slim fit blue jeans designed for comfort and style."
  },

  {
    id: 28,
    name: "Chocolate Travel Bag",
    category: "Bags",
    price: 65000,
    image: chocolateTravelBag,
    description: "A spacious brown leather travel bag for trips and weekends."
  }

];

export default products;