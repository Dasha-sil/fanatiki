const PRODUCTS_URL = "https://dashasil-72b7.restdb.io/rest/products";
const ORDERS_URL = "https://dashasil-72b7.restdb.io/rest/orders";
const API_KEY = "6b030bfacb1c24aa3a625fcb";

const productsList = document.getElementById("products");
const searchInput = document.getElementById("search");
const searchBtn = document.getElementById("search-btn");

const openCartBtn = document.getElementById("open-cart");
const closeCartBtn = document.getElementById("close-cart");
const cartDrawer = document.getElementById("cart-drawer");
const cartOverlay = document.getElementById("cart-overlay");
const cartItemsList = document.getElementById("cart-items");
const cartCountEl = document.getElementById("cart-count");
const cartTotalPriceEl = document.getElementById("cart-total-price");
const checkoutBtn = document.getElementById("checkout-btn");
  
const orderOverlay = document.getElementById("order-overlay");
const closeOrderBtn = document.getElementById("close-order");
const orderForm = document.getElementById("order-form");

const orderProductsList = document.getElementById("order-products-list");
const orderTotal = document.getElementById("order-total");

const customerName = document.getElementById("customer-name");
const customerAddress = document.getElementById("customer-address");
const customerPhone = document.getElementById("customer-phone");
const postNumber = document.getElementById("post-number");


let products = [];

let cart = [];

try {
  cart = JSON.parse(localStorage.getItem("chushpan_cart")) || [];
  if (!Array.isArray(cart)) cart = [];
} catch (error) {
  cart = [];
}



async function getProducts() {
  try {
    const res = await fetch(PRODUCTS_URL, {
      headers: {
        "content-type": "application/json",
        "x-apikey": API_KEY,
        "cache-control": "no-cache",
      },
    });

    if (!res.ok) {
      throw new Error("Помилка мережі: " + res.status);
    }

    products = await res.json();

    renderProducts(products);
  } catch (error) {
    console.error("Помилка завантаження товарів:", error);

    productsList.innerHTML = "";

    const li = document.createElement("li");
    li.textContent =
      "Не вдалося завантажити товари. Перевір RestDB та API KEY.";

    productsList.appendChild(li);
  }
}



function renderProducts(items) {
  productsList.innerHTML = "";

  if (items.length === 0) {
    const li = document.createElement("li");
    li.textContent = "Товарів не знайдено.";
    productsList.appendChild(li);
    return;
  }

  items.forEach((product) => {
    const itemPrice = Number(product.price) || 0;

    const el = document.createElement("li");

    
    const image = document.createElement("img");

    image.className = "product-image";
    image.src =
      product.img ||
      product.image ||
      "https://placehold.co/600x400/140a28/ff35ce?text=No+Photo";

    image.alt = product.name || "Товар";

    image.onerror = () => {
      image.onerror = null;
      image.src = "https://placehold.co/600x400/140a28/ff35ce?text=No+Photo";
    };

    
    const info = document.createElement("div");
    info.className = "product-info";

    const title = document.createElement("div");
    title.className = "product-name";
    title.textContent = product.name || "Без назви";

    const priceTag = document.createElement("div");
    priceTag.className = "product-price";
    priceTag.textContent = `${itemPrice} ₴`;

    const addBtn = document.createElement("button");

    addBtn.className = "add-to-cart-btn";
    addBtn.textContent = "В кошик";

    addBtn.addEventListener("click", () => {
      addToCart(product);
    });

    info.appendChild(title);
    info.appendChild(priceTag);
    info.appendChild(addBtn);

    el.appendChild(image);
    el.appendChild(info);

    productsList.appendChild(el);
  });
}


function searchProducts() {
  const query = searchInput.value.toLowerCase().trim();

  const filtered = products.filter((item) =>
    (item.name || "").toLowerCase().includes(query),
  );

  renderProducts(filtered);
}

searchInput.addEventListener("input", searchProducts);
searchBtn.addEventListener("click", searchProducts);



function addToCart(product) {
  const id = product._id || product.name;

  const existing = cart.find((item) => item.id === id);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: id,
      name: product.name || "Без назви",
      price: Number(product.price) || 0,

      image:
        product.img ||
        product.image ||
        "https://placehold.co/100x100/140a28/ff35ce?text=Foto",

      qty: 1,
    });
  }

  saveAndRenderCart();
}



function changeQty(id, delta) {
  const item = cart.find((i) => i.id === id);

  if (!item) return;

  item.qty += delta;

  if (item.qty <= 0) {
    cart = cart.filter((i) => i.id !== id);
  }

  saveAndRenderCart();
}



function saveAndRenderCart() {
  localStorage.setItem("chushpan_cart", JSON.stringify(cart));

  updateCartUI();
}



function updateCartUI() {
  cartItemsList.innerHTML = "";

  let totalCount = 0;
  let totalPrice = 0;

  if (cart.length === 0) {
    const empty = document.createElement("li");

    empty.textContent = "Кошик порожній";
    empty.style.textAlign = "center";
    empty.style.color = "#b99bc9";
    empty.style.marginTop = "40px";

    cartItemsList.appendChild(empty);
  }

  cart.forEach((item) => {
    totalCount += item.qty;
    totalPrice += item.price * item.qty;

    const li = document.createElement("li");
    li.className = "cart-item";

    const image = document.createElement("img");
    image.src = item.image;
    image.alt = item.name;

    image.onerror = () => {
      image.onerror = null;
      image.src = "https://placehold.co/100x100/140a28/ff35ce?text=Foto";
    };

    const details = document.createElement("div");
    details.className = "cart-item-details";

    const title = document.createElement("div");
    title.className = "cart-item-title";
    title.textContent = item.name;

    const price = document.createElement("div");
    price.className = "cart-item-price";
    price.textContent = `${item.price} ₴ × ${item.qty}`;

    details.appendChild(title);
    details.appendChild(price);

    const controls = document.createElement("div");
    controls.className = "cart-controls";

    const minusBtn = document.createElement("button");
    minusBtn.type = "button";
    minusBtn.textContent = "-";

    minusBtn.addEventListener("click", () => {
      changeQty(item.id, -1);
    });

    const quantity = document.createElement("span");
    quantity.textContent = item.qty;

    const plusBtn = document.createElement("button");
    plusBtn.type = "button";
    plusBtn.textContent = "+";

    plusBtn.addEventListener("click", () => {
      changeQty(item.id, 1);
    });

    controls.appendChild(minusBtn);
    controls.appendChild(quantity);
    controls.appendChild(plusBtn);

    li.appendChild(image);
    li.appendChild(details);
    li.appendChild(controls);

    cartItemsList.appendChild(li);
  });

  cartCountEl.textContent = totalCount;
  cartTotalPriceEl.textContent = totalPrice;
}



function toggleCart(isOpen) {
  cartDrawer.classList.toggle("open", isOpen);
  cartOverlay.classList.toggle("open", isOpen);
}

openCartBtn.addEventListener("click", () => toggleCart(true));

closeCartBtn.addEventListener("click", () => toggleCart(false));

cartOverlay.addEventListener("click", () => toggleCart(false));



function openOrderModal() {
  if (cart.length === 0) {
    alert("Спочатку додай товари в кошик!");
    return;
  }

  orderProductsList.innerHTML = "";

  let total = 0;

  cart.forEach((item) => {
    const li = document.createElement("li");

    const name = document.createElement("span");
    name.textContent = `${item.name} × ${item.qty}`;

    const price = document.createElement("span");
    price.textContent = `${item.price * item.qty} ₴`;

    li.appendChild(name);
    li.appendChild(price);

    orderProductsList.appendChild(li);

    total += item.price * item.qty;
  });

  orderTotal.textContent = total;

  toggleCart(false);

  orderOverlay.classList.add("open");
}

function closeOrderModal() {
  orderOverlay.classList.remove("open");
}

closeOrderBtn.addEventListener("click", closeOrderModal);

orderOverlay.addEventListener("click", (e) => {
  if (e.target === orderOverlay) {
    closeOrderModal();
  }
});



checkoutBtn.addEventListener("click", openOrderModal);


orderForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (cart.length === 0) {
    alert("Кошик порожній!");
    closeOrderModal();
    return;
  }

  const submitBtn = orderForm.querySelector(".submit-order");

  
  const name = customerName.value.trim();
  const address = customerAddress.value.trim();
  const phone = customerPhone.value.trim();
  const post = Number(postNumber.value);

  if (!name || !address || !phone || !Number.isInteger(post) || post < 1) {
    alert("Перевір правильність заповнення всіх полів!");
    return;
  }

  
  const orderData = {
    name: name,
    address: address,
    phone: phone,

    status: "Нове замовлення",

    post_number: post,

    products: cart.map((item) => ({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: item.qty,
      image: item.image,
    })),
  };

  try {
    submitBtn.disabled = true;
    submitBtn.textContent = "Відправлення...";

    const response = await fetch(ORDERS_URL, {
      method: "POST",

      headers: {
        "content-type": "application/json",
        "x-apikey": API_KEY,
        "cache-control": "no-cache",
      },

      body: JSON.stringify(orderData),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error("RestDB: " + response.status + " " + errorText);
    }

    alert("Замовлення успішно оформлено!");

    
    cart = [];

    saveAndRenderCart();

  
    orderForm.reset();

    
    closeOrderModal();
  } catch (error) {
    console.error("Помилка оформлення замовлення:", error);

    alert("Не вдалося оформити замовлення. Перевір RestDB та спробуй ще раз.");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Підтвердити замовлення";
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeOrderModal();
    toggleCart(false);
  }
});

updateCartUI();
getProducts();


async function createOrder(body) {
try {
const options = {
  method: "POST",
headers: {
        "content-type": "application/json",
        "x-apikey": API_KEY,
        "cache-control": "no-cache",
      },
      body: JSON.stringify(body),
};
const res = await fetch(ORDERS_URL, options);
if (!res.ok) {
  throw new Error("Error" + res.status)
}
const data = await res.json();
console.log(data);
} catch (error) {
  console.error(error);
}
}

const checkOutForm = document.getElementById("orderForm");
checkOutForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const { name, phone, address, zip } = e.target;

  const newOrder = {
    name: name.value,
    phone: phone.value,
    address: address.value,
    post_number: Number(zip.value),
    products: cartItemsList,
    status: "created",
  };

  createOrder(newOrder);
});