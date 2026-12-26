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
  }

];

export default products;