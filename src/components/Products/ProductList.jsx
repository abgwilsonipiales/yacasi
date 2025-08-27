import React, { useState, useEffect } from 'react';
import { FaShoppingCart, FaEye, FaHeart, FaStar, FaFilter, FaSearch } from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8787/api';

const ProductList = ({ category = 'all', featured = false }) => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(category);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 10000 });
  const [sortBy, setSortBy] = useState('featured');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [products, selectedCategory, priceRange, sortBy, searchTerm]);

  const fetchProducts = async () => {
    try {
      const params = featured ? { featured: true } : {};
      const response = await axios.get(`${API_URL}/products`, { params });
      setProducts(response.data);
      setFilteredProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Error al cargar productos');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API_URL}/categories`);
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const filterProducts = () => {
    let filtered = [...products];

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(p => p.categoria_id === selectedCategory);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(p =>
        p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.descripcion.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by price range
    filtered = filtered.filter(p =>
      p.precio >= priceRange.min && p.precio <= priceRange.max
    );

    // Sort products
    switch (sortBy) {
      case 'price-low':
        filtered.sort((a, b) => a.precio - b.precio);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.precio - a.precio);
        break;
      case 'newest':
        filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        break;
      case 'rating':
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      default:
        filtered.sort((a, b) => b.destacado - a.destacado);
    }

    setFilteredProducts(filtered);
  };

  const addToCart = async (productId) => {
    if (!user) {
      toast.error('Debes iniciar sesión para agregar productos al carrito');
      return;
    }

    try {
      await axios.post(`${API_URL}/cart/add`, {
        producto_id: productId,
        cantidad: 1
      });
      toast.success('Producto agregado al carrito');
    } catch (error) {
      toast.error('Error al agregar al carrito');
    }
  };

  const addToWishlist = async (productId) => {
    if (!user) {
      toast.error('Debes iniciar sesión para agregar a favoritos');
      return;
    }

    try {
      await axios.post(`${API_URL}/wishlist/add`, {
        producto_id: productId
      });
      toast.success('Agregado a favoritos');
    } catch (error) {
      toast.error('Error al agregar a favoritos');
    }
  };

  const ProductCard = ({ product }) => (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300">
      <div className="relative">
        <img
          src={product.imagen_principal || '/placeholder-product.jpg'}
          alt={product.nombre}
          className="w-full h-48 object-cover"
        />
        {product.descuento > 0 && (
          <span className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded-md text-sm">
            -{product.descuento}%
          </span>
        )}
        {product.destacado && (
          <span className="absolute top-2 right-2 bg-yellow-500 text-white px-2 py-1 rounded-md text-sm">
            Destacado
          </span>
        )}
        <div className="absolute bottom-2 right-2 flex space-x-2">
          <button
            onClick={() => addToWishlist(product.id)}
            className="bg-white p-2 rounded-full shadow-md hover:bg-gray-100"
          >
            <FaHeart className="text-gray-600 hover:text-red-500" />
          </button>
          <button
            onClick={() => window.location.href = `/productos/${product.slug}`}
            className="bg-white p-2 rounded-full shadow-md hover:bg-gray-100"
          >
            <FaEye className="text-gray-600" />
          </button>
        </div>
      </div>
      
      <div className="p-4">
        <h3 className="font-semibold text-lg mb-2 line-clamp-1">{product.nombre}</h3>
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.descripcion_corta}</p>
        
        <div className="flex items-center mb-3">
          {[...Array(5)].map((_, i) => (
            <FaStar
              key={i}
              className={`text-sm ${
                i < Math.floor(product.rating || 0) ? 'text-yellow-400' : 'text-gray-300'
              }`}
            />
          ))}
          <span className="text-gray-500 text-sm ml-2">({product.reviews || 0})</span>
        </div>
        
        <div className="flex items-center justify-between">
          <div>
            {product.descuento > 0 ? (
              <>
                <span className="text-gray-400 line-through text-sm">${product.precio}</span>
                <span className="text-xl font-bold text-green-600 ml-2">
                  ${(product.precio * (1 - product.descuento / 100)).toFixed(2)}
                </span>
              </>
            ) : (
              <span className="text-xl font-bold">${product.precio}</span>
            )}
          </div>
          <button
            onClick={() => addToCart(product.id)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
          >
            <FaShoppingCart />
            <span>Agregar</span>
          </button>
        </div>
        
        {product.tipo === 'digital' && (
          <div className="mt-2">
            <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full">
              Producto Digital
            </span>
          </div>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">
          {featured ? 'Productos Destacados' : 'Todos los Productos'}
        </h1>
        
        {/* Search Bar */}
        <div className="flex items-center space-x-4 mb-6">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Buscar productos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 pl-10 border rounded-lg focus:outline-none focus:border-blue-500"
            />
            <FaSearch className="absolute left-3 top-3 text-gray-400" />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
          >
            <option value="featured">Destacados</option>
            <option value="newest">Más recientes</option>
            <option value="price-low">Precio: Menor a Mayor</option>
            <option value="price-high">Precio: Mayor a Menor</option>
            <option value="rating">Mejor valorados</option>
          </select>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Sidebar Filters */}
        <div className="w-64 hidden lg:block">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="font-semibold text-lg mb-4 flex items-center">
              <FaFilter className="mr-2" /> Filtros
            </h3>
            
            {/* Categories */}
            <div className="mb-6">
              <h4 className="font-medium mb-3">Categorías</h4>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="category"
                    value="all"
                    checked={selectedCategory === 'all'}
                    onChange={() => setSelectedCategory('all')}
                    className="mr-2"
                  />
                  <span>Todas</span>
                </label>
                {categories.map((cat) => (
                  <label key={cat.id} className="flex items-center">
                    <input
                      type="radio"
                      name="category"
                      value={cat.id}
                      checked={selectedCategory === cat.id}
                      onChange={() => setSelectedCategory(cat.id)}
                      className="mr-2"
                    />
                    <span>{cat.nombre}</span>
                  </label>
                ))}
              </div>
            </div>
            
            {/* Price Range */}
            <div className="mb-6">
              <h4 className="font-medium mb-3">Rango de Precio</h4>
              <div className="space-y-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={priceRange.min}
                  onChange={(e) => setPriceRange({ ...priceRange, min: Number(e.target.value) })}
                  className="w-full px-3 py-2 border rounded"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={priceRange.max}
                  onChange={(e) => setPriceRange({ ...priceRange, max: Number(e.target.value) })}
                  className="w-full px-3 py-2 border rounded"
                />
              </div>
            </div>
            
            <button
              onClick={() => {
                setSelectedCategory('all');
                setPriceRange({ min: 0, max: 10000 });
                setSearchTerm('');
              }}
              className="w-full bg-gray-200 text-gray-700 py-2 rounded hover:bg-gray-300"
            >
              Limpiar Filtros
            </button>
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1">
          <div className="mb-4 text-gray-600">
            {filteredProducts.length} productos encontrados
          </div>
          
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No se encontraron productos</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductList;
