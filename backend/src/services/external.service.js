const fetch = require("node-fetch");

/**
 * Simple helper hitting DummyJSON to showcase an external integration.
 * Returns a small payload so we don't bloat responses.
 */
async function fetchExampleProduct() {
  const url = "https://dummyjson.com/products/1";
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("DummyJSON unavailable");
  }
  const data = await response.json();
  return {
    id: data.id,
    title: data.title,
    price: data.price,
    rating: data.rating,
    category: data.category,
    thumbnail: data.thumbnail,
  };
}

module.exports = {
  fetchExampleProduct,
};
