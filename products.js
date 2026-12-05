/* ECO FASHION - 100 PRODUCT CATALOGUE */

const productNames = {
  Men: [
    "Classic Cotton T-Shirt","Everyday Oxford Shirt","Relaxed Fit Denim",
    "South Cotton Kurta","Minimal Polo T-Shirt","Linen Blend Shirt",
    "Streetwear Hoodie","Casual Jogger Pants","Checked Casual Shirt",
    "Essential Crew Neck","Regular Fit Jeans","Textured Overshirt",
    "Cotton Pathani Kurta","Graphic Print Tee","Smart Casual Trousers",
    "Weekend Sweatshirt","Striped Resort Shirt","Utility Cargo Pants",
    "Classic Denim Jacket","Premium Cotton Vest","Lightweight Bomber",
    "Casual Short Sleeve Shirt","Formal Slim Trousers",
    "Relaxed Linen Kurta","Everyday Track Pants"
  ],

  Women: [
    "Printed Cotton Kurti","Everyday Straight Kurta","Floral Midi Dress",
    "Classic Anarkali Kurta","Soft Cotton Top","Casual Wide Leg Jeans",
    "Ethnic Co-ord Set","Printed A-Line Dress","Linen Blend Shirt",
    "Daily Wear Leggings","Festive Kurti Set","Minimal Black Dress",
    "Cotton Tunic Top","Flared Palazzo Pants","Elegant Saree Style Set",
    "Relaxed Denim Jacket","Embroidered Kurta","Striped Casual Top",
    "Tiered Maxi Dress","Classic Shirt Dress","Soft Knit Cardigan",
    "Everyday Salwar Set","Printed Crop Top","Straight Fit Trousers",
    "Weekend Jumpsuit"
  ],

  Kids: [
    "Kids Cotton T-Shirt","Boys Casual Shirt","Girls Floral Frock",
    "Kids Printed Hoodie","Cotton Shorts Set","Girls Party Dress",
    "Boys Jogger Set","Kids Denim Dungaree","Everyday Polo Tee",
    "Girls Cotton Kurti","Printed Night Suit","Kids Sweatshirt",
    "Boys Cargo Pants","Girls Leggings Set","Festive Ethnic Set",
    "Kids Casual Jacket","Graphic T-Shirt","Soft Cotton Frock",
    "Boys Checked Shirt","Girls Co-ord Set","Kids Track Pants",
    "Summer Romper","Denim Shorts","Kids Party Wear Set",
    "Everyday Cotton Dress"
  ],

  Shoes: [
    "Classic Everyday Sneakers","Street Runner Shoes",
    "Minimal White Sneakers","Casual Canvas Shoes",
    "Comfort Walking Shoes","Retro Court Sneakers",
    "Lightweight Sports Shoes","Everyday Slip-ons",
    "High Top Sneakers","Running Trainer Shoes","Classic Loafers",
    "Casual Sandals","Formal Lace-up Shoes","Weekend Slides",
    "Mesh Running Shoes","Chunky Street Sneakers",
    "Kids Everyday Sneakers","Soft Sole Kids Shoes",
    "Women Casual Flats","Comfort Strap Sandals",
    "Classic Black Sneakers","Outdoor Trail Shoes",
    "Minimal Slip-on Shoes","Daily Wear Trainers",
    "Premium Casual Shoes"
  ]
};

const categoryDescriptions = {
  Men: "An easy everyday essential with a comfortable fit and versatile styling. Designed for daily wear.",
  Women: "A versatile wardrobe staple with an easy silhouette. Style it for everyday plans or special moments.",
  Kids: "A comfortable everyday style made for play, movement and memorable little moments.",
  Shoes: "A versatile pair designed for everyday comfort and easy styling. Check your preferred size before ordering."
};

const categoryBase = {
  Men: 499,
  Women: 599,
  Kids: 299,
  Shoes: 899
};

const sizesByCategory = {
  Men: ["S","M","L","XL","XXL"],
  Women: ["S","M","L","XL","XXL"],
  Kids: ["2-3Y","4-5Y","6-7Y","8-9Y","10-11Y"],
  Shoes: ["UK 6","UK 7","UK 8","UK 9","UK 10"]
};

/* Product image URLs */
function makeImage(index, category) {
  const images = {
    Men: [
      "photo-1521572163474-6864f9cf17ab",
      "photo-1516826957135-700dedea698c",
      "photo-1618354691373-d851c5c3a990",
      "photo-1598033129183-c4f50c736f10",
      "photo-1627225924765-552d49cf47ad",
      "photo-1523398002811-999ca8dec234"
    ],
    Women: [
      "photo-1483985988355-763728e1935b",
      "photo-1490481651871-ab68de25d43d",
      "photo-1539109136881-3be0616acf4b",
      "photo-1485230895905-ec40ba36b9bc",
      "photo-1595777457583-95e059d581b8",
      "photo-1551232864-3f0890e580d9"
    ],
    Kids: [
      "photo-1503919005314-30d93d07d823",
      "photo-1519238263530-99abcd3b5d0e",
      "photo-1519689680058-324335c77eba",
      "photo-1516627145497-ae6968895b74"
    ],
    Shoes: [
      "photo-1549298916-b41d501d3772",
      "photo-1542291026-7eec264c27ff",
      "photo-1460353581641-37baddab0fa2",
      "photo-1495555961986-6d4c1ecb7be3",
      "photo-1525966222134-fcfa99b8ae77"
    ]
  };

  const list = images[category];
  const photo = list[index % list.length];

  return `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=800&q=85`;
}

/* Generate exactly 25 products per category */
const products = [];

["Men","Women","Kids","Shoes"].forEach(category => {

  productNames[category].forEach((name, index) => {

    const price =
      categoryBase[category] +
      (index % 5) * 250 +
      (Math.floor(index / 5) * 100);

    const discount = 10 + (index % 4) * 5;

    products.push({
      id: `${category.toLowerCase()}-${String(index + 1).padStart(2,"0")}`,
      name: name,
      category: category,
      brand: "ECO FASHION",
      price: price,
      oldPrice: Math.round(price / (1 - discount / 100)),
      discount: discount,
      rating: (4 + (index % 10) / 10).toFixed(1),
      reviews: 18 + (index * 17) % 380,
      sizes: sizesByCategory[category],
      colors: ["Black","White","Grey","Navy"],
      description: categoryDescriptions[category],
      material: category === "Shoes" ? "Mixed materials" : "Cotton blend",
      image: makeImage(index, category),
      badge:
        index % 7 === 0 ? "BESTSELLER" :
        index % 5 === 0 ? "NEW DROP" : ""
    });

  });

});

console.log("ECO FASHION PRODUCTS:", products.length);