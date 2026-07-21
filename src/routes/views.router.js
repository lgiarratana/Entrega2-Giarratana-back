const { Router } = require('express');
const Product = require('../models/product.model');
const Cart = require('../models/cart.model');

const router = Router();

// GET /products - listado con paginacion
router.get('/products', async (req, res) => {
  try {
    const { limit = 10, page = 1, sort, query } = req.query;

    const filter = {};
    if (query) {
      if (query === 'available' || query === 'unavailable') {
        filter.status = query === 'available';
      } else {
        filter.category = query;
      }
    }

    const options = { limit: parseInt(limit), page: parseInt(page), lean: true };
    if (sort === 'asc') options.sort = { price: 1 };
    if (sort === 'desc') options.sort = { price: -1 };

    const result = await Product.paginate(filter, options);

    res.render('index', {
      products: result.docs,
      totalPages: result.totalPages,
      prevPage: result.prevPage,
      nextPage: result.nextPage,
      page: result.page,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      prevLink: result.hasPrevPage ? `/products?page=${result.prevPage}` : null,
      nextLink: result.hasNextPage ? `/products?page=${result.nextPage}` : null
    });
  } catch (error) {
    res.status(500).send(error.message);
  }
});

// GET /products/:pid - detalle de producto
router.get('/products/:pid', async (req, res) => {
  try {
    const product = await Product.findById(req.params.pid).lean();
    if (!product) return res.status(404).send('Producto no encontrado');
    res.render('productDetail', { product });
  } catch (error) {
    res.status(500).send(error.message);
  }
});

// GET /carts/:cid - vista de un carrito especifico
router.get('/carts/:cid', async (req, res) => {
  try {
    const cart = await Cart.findById(req.params.cid).populate('products.product').lean();
    if (!cart) return res.status(404).send('Carrito no encontrado');
    res.render('cartDetail', { cart });
  } catch (error) {
    res.status(500).send(error.message);
  }
});

module.exports = router;
