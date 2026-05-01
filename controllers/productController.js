const Product = require('../models/Product');

// 👉 Business logic import (external module)
const {
  getAllProducts,
  getProductById
} = require('../utils/businessLogic');


// 🔹 GET ALL PRODUCTS (Integrated Logic + DB Fallback)
exports.getProducts = async (req, res) => {
  try {
    // Use external business logic
    const products = getAllProducts();

    return res.json({
      success: true,
      source: "external-module",
      data: products
    });

  } catch (err) {
    // Fallback to database
    try {
      const { search, category, page = 1, limit = 10 } = req.query;
      const query = { isActive: true };

      if (search) query.name = { $regex: search, $options: 'i' };
      if (category) query.category = category;

      const products = await Product.find(query)
        .skip((page - 1) * limit)
        .limit(Number(limit));

      const total = await Product.countDocuments(query);

      return res.json({ products, total, page: Number(page) });

    } catch (dbErr) {
      return res.status(500).json({ msg: dbErr.message });
    }
  }
};


// 🔹 GET SINGLE PRODUCT (Integrated Logic + DB Fallback)
exports.getProduct = async (req, res) => {
  try {
    const product = getProductById(req.params.id);

    if (!product) {
      return res.status(404).json({ msg: "Not found" });
    }

    return res.json(product);

  } catch (err) {
    try {
      const p = await Product.findById(req.params.id);

      if (!p) return res.status(404).json({ msg: 'Not found' });

      return res.json(p);

    } catch (dbErr) {
      return res.status(500).json({ msg: dbErr.message });
    }
  }
};


// 🔹 CREATE PRODUCT (Database)
exports.createProduct = async (req, res) => {
  try {
    const p = await Product.create(req.body);
    res.status(201).json(p);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
};


// 🔹 UPDATE PRODUCT (Database)
exports.updateProduct = async (req, res) => {
  try {
    const p = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(p);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
};


// 🔹 DELETE PRODUCT (Soft Delete)
exports.deleteProduct = async (req, res) => {
  await Product.findByIdAndUpdate(req.params.id, { isActive: false });
  res.json({ msg: 'Product deactivated' });
};


// 🔹 PRODUCT STATS (Integrated Logic + DB Fallback)
exports.getStats = async (req, res) => {
  try {
    const products = getAllProducts();

    return res.json({
      totalProducts: products.length,
      source: "external-module"
    });

  } catch (err) {
    try {
      const stats = await Product.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: '$category',
            totalProducts: { $sum: 1 },
            totalStock: { $sum: '$stock.qty' },
            avgPrice: { $avg: '$price.selling' },
          },
        },
      ]);

      return res.json(stats);

    } catch (dbErr) {
      return res.status(500).json({ msg: dbErr.message });
    }
  }
};