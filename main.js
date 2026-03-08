// Lagrar HTML-element som variabler
const productCardContainer = document.getElementById("product-card-container");
const cartContainer = document.getElementById("cart-container");
const productContainer = document.getElementById("product-container");
const categoriesDropdown = document.getElementById("categories-dropdown");
const searchTextbox = document.getElementById("search-textbox");
const searchBtn = document.getElementById("search-button");

// Klass som representerar produkter
class Product {
  constructor(id, title, price, description, category, image, rating) {
    this.id = id;
    this.title = title;
    this.price = price;
    this.description = description;
    this.category = category;
    this.image = image;
    this.rating = { count: rating.count, rate: rating.rate };
  }
}

// Denna klass ärver allt från Product och lägger till en egenskap i
// konstruktorn för hur många av produkten som finns i cart
class CartProduct extends Product {
  constructor(product) {
    super(product.id, product.title, product.price, product.description, product.category, product.image, product.rating);
    this.amountInCart = 1;
  }
}

// Array som ska innehålla alla produkter (Product-objekt)
let products = [];

// Array som ska innehålla alla produkter i kundvagnen (CartProduct-objekt).
// Kundvagnen lagras i localStorage i funktionerna längre ner, så om det
// finns data sparat där så laddas det in i arrayen, annars blir det en
// tom array.
let cart = JSON.parse(localStorage.getItem("cart") || "[]");


// ***** FUNKTIONER *****

// Hämtar alla produkter från Fake Store API
async function getAllProducts() {
  // Rensar products-arrayen för att undvika dubletter
  products = [];

  // Försöker hämta produkterna med fetch från APIn
  const response = await fetch("https://fakestoreapi.com/products");

  // Kastar ett fel om statuskoden som returneras är något annat än 200-299
  if (!response.ok) {
    throw new Error("Failed to get products");
  }

  // Omvandlar responsen till JSON
  const data = await response.json();

  console.log(data);

  // Omvandlar JSON-datan till Product-objekt och pushar in dem i product-arrayen
  data.forEach(product => {
    products.push(new Product(product.id, product.title, product.price, product.description, product.category, product.image, product.rating));
  });

  // Loggar arrayen i konsolen
  console.log("Retrieved products from Fake Store API:");
  console.log(products);

  // Kallar på funktionen här under som skapar product cards
  createProductCards(products);
}

// Hämtar en enskild produkt via dess ID
async function getSingleProduct() {
  // Hämtar produktens ID via URL:en på product.html-sidan
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  // Försöker hämta den enskilda produkten med fetch
  const response = await fetch(`https://fakestoreapi.com/products/${id}`);

  // Kastar ett fel om statuskoden som returneras är något annat än 200-299
  if (!response.ok) {
    throw new Error("Failed to get product");
  }

  // Omvandlar responsen till JSON
  const data = await response.json();

  // Skapar HTML på produktsidan med all data vi hämtade via fetch-requesten
  productContainer.innerHTML = `
    <div class="product-image-wrapper">
      <img src="${data.image}" />
    </div>
    <span class="product-title">${data.title}</span>
    <span class="product-category">Category: ${data.category}</span>
    <span class="product-price">\$${data.price}</span>
    <span class="product-description">${data.description}</span>
    <span class="product-rating-rate">Rating: ${data.rating.rate}</span>
    <span class="product-rating-count">Amount of ratings: ${data.rating.count}</span>`;
}

// Skapar product cards
function createProductCards(productsArray) {
  // Lägger till HTML för alla produkter i product-arrayen. Eftersom vi inte tar
  // in någon user input så ska det vara lugnt att använda innerHTML här.
  productsArray.forEach(product => {
    productCardContainer.innerHTML += `
      <div class="product-card">
        <div class="product-card-image-wrapper">
          <img src="${product.image}" />
        </div>
        <div class="product-card-bottom">
          <div class="product-card-text">
            <a class="product-card-title" href="./product.html?id=${product.id}">${product.title}</a>
            <span class="product-card-price">\$${product.price}</span>
          </div>
          <button onclick="addProductToCart(${product.id})">ADD TO CART</button>
        </div>
      </div>`;
  });
}

// Rensar product-arrayen och alla product cards
function clearAllProducts() {
  products = [];
  productCardContainer.innerHTML = "";
  console.log("Cleared products from array and HTML");
}

// Visar och döljer kundvagnen
function toggleCart() {
  if (cartContainer.style.display === "flex") {
    cartContainer.style.display = "none";
  } else {
    cartContainer.style.display = "flex";
  }
}

// Lägger till HTML för en produkt i kundvagnen (bara ett product
// card i det här fallet för att jag är lat)
function createCartProductCard(cartProduct) {
  cartContainer.innerHTML += `  
    <div id="cart-product-${cartProduct.id}" class="product-card">
      <div class="product-card-image-wrapper">
        <img src="${cartProduct.image}" />
      </div>
      <div class="product-card-bottom">
        <div class="product-card-text">
          <a class="product-card-title" href="./product.html?id=${cartProduct.id}">${cartProduct.title}</a>
          <span class="product-card-price">\$${cartProduct.price}</span>
        </div>
        <div class="product-cart-quantity">
          <button class="increase-button" onclick="cartIncreaseQuantity(${cartProduct.id})">+</button>
          <span class="quantity-text" id="quantity-${cartProduct.id}">${cartProduct.amountInCart}</span>
          <button class="decrease-button" onclick="cartDecreaseQuantity(${cartProduct.id})">-</button>
        </div>
      </div>
    </div>`;
}

// Uppdaterar kundvagnen med den data som finns i localStorage, och skapar HTML för dessa.
//  Finns det ingen data så blir det bara en tom array.
function updateCart() {
  cart = JSON.parse(localStorage.getItem("cart") || "[]");

  cart.forEach(cartProduct => { 
    createCartProductCard(cartProduct);
  });
}

// Ökar antalet hos en produkt i kundvagnen med 1
function cartIncreaseQuantity(id) {
  // Hittar CartProduct-objektet som har ett matchande ID med parametern
  const productInCart = cart.find(cartProduct => cartProduct.id === id);

  // Uppdaterar värdet som räknar antalet produkter i kundvagnen i arrayen
  productInCart.amountInCart++;

  // Uppdaterar produktens HTML så att rätt antal visas
  const quantityText = document.getElementById(`quantity-${productInCart.id}`);
  quantityText.textContent = productInCart.amountInCart;

  // Loggar produkten i konsolen
  console.log("Increased quantity of product by 1:");
  console.log(productInCart);

  // Uppdaterar localStorage så att det matchar den nya cart-arrayen
  localStorage.setItem("cart", JSON.stringify(cart));
}

// Minskar antalet hos en produkt i kundvagnen med 1 (samma princip som funktionen
// ovan, men om antalet blir mindre än 1 så tas produkten bort från kundvagnen)
function cartDecreaseQuantity(id) {
  const productInCart = cart.find(cartProduct => cartProduct.id === id);

  productInCart.amountInCart--;

  // Om amountInCart-värdet blir mindre än 1
  if (productInCart.amountInCart < 1) {
    // Skapar en variabel med det index produkten som ska raderas har i cart-arrayen
    const index = cart.indexOf(productInCart);

    // Tar bort 1 objekt ur cart-arrayen vid "index" med splice-metoden
    cart.splice(index, 1);

    // Tar även bort HTML-elementet för produkten
    cartProductCard = document.getElementById(`cart-product-${productInCart.id}`);
    cartProductCard.remove();

    console.log("Removed product from cart:");
    console.log(productInCart);
  }
  else {
    // Annars minskas bara värdet med 1
    const quantityText = document.getElementById(`quantity-${productInCart.id}`);
    quantityText.textContent = productInCart.amountInCart;
  }

  localStorage.setItem("cart", JSON.stringify(cart));
}

// Lägger till en produkt i kundvagnen
function addProductToCart(id) {
  // Visar kundvagnen när en produkt läggs till
  cartContainer.style.display = "flex";

  // Kollar först om produkten redan finns i kundvagnen via ID:t, och kallar
  // i så fall på funktionen som ökar antalet.
  const productInCart = cart.find(cartProduct => cartProduct.id === id);
  if (productInCart) {
    cartIncreaseQuantity(id);
  }
  // Om produkten inte redan finns i kundvagnen körs allt detta
  else {
    // Hittar produkten som ska läggas till i products-arrayen via dess ID-parameter
    const product = products.find(product => product.id === id);

    // Skapar ett nytt CartProduct-objekt av produkten som ska läggas till,
    // pushar in det i cart-arrayen, och skapar HTML för produkten i cart
    const cartProduct = new CartProduct(product);
    cart.push(cartProduct);
    createCartProductCard(cartProduct);

    // Uppdaterar localStorage så att det matchar den nya cart-arrayen
    localStorage.setItem("cart", JSON.stringify(cart));

    // Loggar produkten i konsolen
    console.log("Product added to cart:");
    console.log(cartProduct);
  }
}

// Rensar hela kundvagnen (cart-arrayen, all HTML, och localStorage)
function clearCart() {
  localStorage.removeItem("cart");

  cart = [];
  cartContainer.innerHTML = "";

  console.log("Cleared products from cart");
}

// Söker efter en kategori
function searchByCategory() {
  // Hämtar kategorin som ska sökas efter från dropdown-menyn
  const searchCategory = categoriesDropdown.value;

  // Hämtar sökordet från sökrutan
  const searchTerm = searchTextbox.value.toLowerCase();

  // Använder filter för att loopa igenom hela products-arrayen.
  // Alla produkter som både har en titel som innehåller texten
  // i sökrutan, och matchar den valda kategorin i dropdownmenyn, 
  // stoppas in i searchResults-arrayen.
  const searchResults = products.filter(product => {
    const matchesTitle = product.title.toLowerCase().includes(searchTerm);
    const matchesCategory = searchCategory === "all items" || product.category === searchCategory;
    return matchesTitle && matchesCategory;
  });

  // Rensar alla product cards och skapar nya med searchResults-arrayen
  // för att kunna visa sökresultaten
  productCardContainer.innerHTML = "";
  createProductCards(searchResults);

  console.log(`Found ${searchResults.length} results for "${searchTerm}" in category "${searchCategory}"`);
}

// Kör funktioner när sidorna laddas
window.onload = () => {
  updateCart();

  if (document.body.id === "index") {
    getAllProducts();
  }
  else if (document.body.id === "product") {
    getSingleProduct();
  }
}