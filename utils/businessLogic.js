const Product = require("../models/Product");

// 🔹 1. Update Stock (disabled for now)
async function updateStock() {
  return null;
}

// 🔹 2. Find Warehouse (disabled for now)
async function findBestWarehouse() {
  return null;
}

// 🔹 3. Suggest Alternative Products (WORKING)
async function suggestAlternative(productId) {
  const product = await Product.findById(productId);

  if (!product || !product.category) return [];

  return await Product.find({
    category: product.category,
    _id: { $ne: productId }
  }).limit(2);
}

// 🔹 4. Place Order (disabled safely)
async function placeOrder() {
  return null;
}

// 🔹 5. Low Stock Alert (disabled)
async function checkLowStock() {
  return [];
}

// 🔹 6. Daily Orders (disabled)
async function dailyOrders() {
  return [];
}

// 🔹 7. Stock Summary (disabled)
async function stockSummary() {
  return [];
}

// 🔹 8. Get All Products (MAIN FUNCTION FOR INTEGRATION)
async function getAllProducts() {
  return await Product.find({});
}

// 🔹 9. Get Single Product
async function getProductById(id) {
  return await Product.findById(id);
}

module.exports = {
  updateStock,
  placeOrder,
  checkLowStock,
  dailyOrders,
  stockSummary,
  findBestWarehouse,
  suggestAlternative,
  getAllProducts,
  getProductById
};