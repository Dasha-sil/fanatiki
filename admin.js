const PRODUCTS_URL = "https://dashasil-72b7.restdb.io/rest/products";
const ORDERS_URL = "https://dashasil-72b7.restdb.io/rest/orders";
const API_KEY = "6b030bfacb1c24aa3a625fcb";

const newProductForm = document.getElementById("newProductForm");
newProductForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const { name, desc, img, price } = e.target;

  const newProduct = {
    name: name.value,
    desc: desc.value,
    img: img.value,
    price: price.value,
  };

  createNewProduct(newProduct);
});

async function createNewProduct(body) {
 try {
  const options = {
    method: "POST",
      headers: {
        "cache-control": "no-cache",
        "x-apikey": API_KEY,
        "content-type": "application/json",
      },
      body: JSON.stringify(body),
};
const res = await fetch(PRODUCTS_URL, options);
if (!res.ok) {
  throw new Error("Error" + res.status);
}
const data = await res.json();
console.log(data);
} catch (error) {
  console.error(error)
}
};