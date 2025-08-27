import React, { useState, useEffect } from 'react';
import {
  FaPlus, FaEdit, FaTrash, FaEye, FaSave, FaTimes,
  FaUpload, FaTag, FaBox, FaDigitalOcean, FaPercent
} from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8787/api';

const ProductManager = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    type: '',
    status: ''
  });
  
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    precio_oferta: '',
    sku: '',
    categoria_id: '',
    tipo: 'fisico',
    stock: '',
    peso: '',
    dimensiones: '',
    imagenes: [],
    caracteristicas: [],
    tags: [],
    estado: 'activo',
    destacado: false,
    descarga_url: '',
    descarga_limite: '',
    meta_title: '',
    meta_description: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        axios.get(`${API_URL}/products`),
        axios.get(`${API_URL}/categories`)
      ]);
      setProducts(productsRes.data || []);
      setCategories(categoriesRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Error al cargar productos');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.nombre || !formData.precio || !formData.categoria_id) {
      toast.error('Por favor completa los campos requeridos');
      return;
    }

    try {
      const productData = {
        ...formData,
        precio: parseFloat(formData.precio),
        precio_oferta: formData.precio_oferta ? parseFloat(formData.precio_oferta) : null,
        stock: formData.tipo === 'fisico' ? parseInt(formData.stock) : null,
        descarga_limite: formData.tipo === 'digital' ? parseInt(formData.descarga_limite) : null
      };

      if (editingProduct) {
        const response = await axios.put(`${API_URL}/products/${editingProduct.id}`, productData);
        setProducts(products.map(p => p.id === editingProduct.id ? response.data : p));
        toast.success('Producto actualizado exitosamente');
      } else {
        const response = await axios.post(`${API_URL}/products`, productData);
        setProducts([response.data, ...products]);
        toast.success('Producto creado exitosamente');
      }

      resetForm();
      setShowModal(false);
    } catch (error) {
      toast.error('Error al guardar producto');
      console.error(error);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      ...product,
      caracteristicas: product.caracteristicas || [],
      tags: product.tags || [],
      imagenes: product.imagenes || []
    });
    setShowModal(true);
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('¿Estás seguro de eliminar este producto?')) return;

    try {
      await axios.delete(`${API_URL}/products/${productId}`);
      setProducts(products.filter(p => p.id !== productId));
      toast.success('Producto eliminado');
    } catch (error) {
      toast.error('Error al eliminar producto');
    }
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    const formData = new FormData();
    
    files.forEach(file => {
      formData.append('images', file);
    });

    try {
      const response = await axios.post(`${API_URL}/upload/images`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setFormData(prev => ({
        ...prev,
        imagenes: [...prev.imagenes, ...response.data.urls]
      }));
      
      toast.success('Imágenes subidas exitosamente');
    } catch (error) {
      toast.error('Error al subir imágenes');
    }
  };

  const addFeature = () => {
    const feature = prompt('Ingresa una característica del producto:');
    if (feature) {
      setFormData(prev => ({
        ...prev,
        caracteristicas: [...prev.caracteristicas, feature]
      }));
    }
  };

  const removeFeature = (index) => {
    setFormData(prev => ({
      ...prev,
      caracteristicas: prev.caracteristicas.filter((_, i) => i !== index)
    }));
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      descripcion: '',
      precio: '',
      precio_oferta: '',
      sku: '',
      categoria_id: '',
      tipo: 'fisico',
      stock: '',
      peso: '',
      dimensiones: '',
      imagenes: [],
      caracteristicas: [],
      tags: [],
      estado: 'activo',
      destacado: false,
      descarga_url: '',
      descarga_limite: '',
      meta_title: '',
      meta_description: ''
    });
    setEditingProduct(null);
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.nombre.toLowerCase().includes(filters.search.toLowerCase()) ||
                         product.descripcion?.toLowerCase().includes(filters.search.toLowerCase());
    const matchesCategory = !filters.category || product.categoria_id === parseInt(filters.category);
    const matchesType = !filters.type || product.tipo === filters.type;
    const matchesStatus = !filters.status || product.estado === filters.status;
    
    return matchesSearch && matchesCategory && matchesType && matchesStatus;
  });

  const exportProducts = async () => {
    try {
      const response = await axios.get(`${API_URL}/products/export`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'products.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Productos exportados exitosamente');
    } catch (error) {
      toast.error('Error al exportar productos');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Gestión de Productos</h1>
        <p className="text-gray-600 mt-2">Administra tu catálogo de productos físicos y digitales</p>
      </div>

      {/* Filters and Actions */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
          <input
            type="text"
            placeholder="Buscar productos..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
          />
          
          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
          >
            <option value="">Todas las categorías</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.nombre}</option>
            ))}
          </select>
          
          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            className="px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
          >
            <option value="">Todos los tipos</option>
            <option value="fisico">Físico</option>
            <option value="digital">Digital</option>
          </select>
          
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
          >
            <option value="">Todos los estados</option>
            <option value="activo">Activo</option>
            <option value="inactivo">Inactivo</option>
            <option value="agotado">Agotado</option>
          </select>
          
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center"
          >
            <FaPlus className="mr-2" /> Nuevo Producto
          </button>
        </div>
        
        <div className="flex justify-end">
          <button
            onClick={exportProducts}
            className="text-green-600 hover:text-green-800"
          >
            Exportar CSV
          </button>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Producto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  SKU
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Categoría
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Precio
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Stock
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Tipo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      {product.imagenes?.[0] && (
                        <img
                          src={product.imagenes[0]}
                          alt={product.nombre}
                          className="h-10 w-10 rounded-lg object-cover mr-3"
                        />
                      )}
                      <div>
                        <div className="text-sm font-medium text-gray-900">{product.nombre}</div>
                        {product.destacado && (
                          <span className="text-xs text-yellow-600">⭐ Destacado</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {product.sku || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {categories.find(c => c.id === product.categoria_id)?.nombre || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className={product.precio_oferta ? 'line-through text-gray-400' : ''}>
                        ${product.precio}
                      </div>
                      {product.precio_oferta && (
                        <div className="text-green-600 font-semibold">
                          ${product.precio_oferta}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {product.tipo === 'fisico' ? (
                      <span className={`${product.stock === 0 ? 'text-red-600' : product.stock < 10 ? 'text-yellow-600' : ''}`}>
                        {product.stock}
                      </span>
                    ) : (
                      <span className="text-gray-400">Digital</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      product.tipo === 'digital' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {product.tipo === 'digital' ? <FaDigitalOcean className="inline mr-1" /> : <FaBox className="inline mr-1" />}
                      {product.tipo}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      product.estado === 'activo' ? 'bg-green-100 text-green-800' :
                      product.estado === 'inactivo' ? 'bg-gray-100 text-gray-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {product.estado}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(product)}
                        className="text-blue-600 hover:text-blue-800"
                        title="Editar"
                      >
                        <FaEdit />
                      </button>
                      <button
                        className="text-gray-600 hover:text-gray-800"
                        title="Ver detalles"
                      >
                        <FaEye />
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="text-red-600 hover:text-red-800"
                        title="Eliminar"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">
                  {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
                </h2>
                <button
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <FaTimes className="text-xl" />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Basic Information */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Información Básica</h3>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Nombre del Producto *
                      </label>
                      <input
                        type="text"
                        value={formData.nombre}
                        onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Descripción
                      </label>
                      <textarea
                        value={formData.descripcion}
                        onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
                        rows="4"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        SKU
                      </label>
                      <input
                        type="text"
                        value={formData.sku}
                        onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Categoría *
                      </label>
                      <select
                        value={formData.categoria_id}
                        onChange={(e) => setFormData({ ...formData, categoria_id: e.target.value })}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
                        required
                      >
                        <option value="">Seleccionar categoría</option>
                        {categories.map(cat => (
                          <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Tipo de Producto
                      </label>
                      <div className="flex space-x-4">
                        <label className="flex items-center">
                          <input
                            type="radio"
                            value="fisico"
                            checked={formData.tipo === 'fisico'}
                            onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                            className="mr-2"
                          />
                          <FaBox className="mr-1" /> Físico
                        </label>
                        <label className="flex items-center">
                          <input
                            type="radio"
                            value="digital"
                            checked={formData.tipo === 'digital'}
                            onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                            className="mr-2"
                          />
                          <FaDigitalOcean className="mr-1" /> Digital
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Pricing and Inventory */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Precio e Inventario</h3>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Precio Regular *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.precio}
                        onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Precio Oferta
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.precio_oferta}
                        onChange={(e) => setFormData({ ...formData, precio_oferta: e.target.value })}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    {formData.tipo === 'fisico' && (
                      <>
                        <div>
                          <label className="block text-sm font-medium mb-2">
                            Stock
                          </label>
                          <input
                            type="number"
                            value={formData.stock}
                            onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-2">
                            Peso (kg)
                          </label>
                          <input
                            type="text"
                            value={formData.peso}
                            onChange={(e) => setFormData({ ...formData, peso: e.target.value })}
                            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-2">
                            Dimensiones
                          </label>
                          <input
                            type="text"
                            value={formData.dimensiones}
                            onChange={(e) => setFormData({ ...formData, dimensiones: e.target.value })}
                            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
                            placeholder="Largo x Ancho x Alto"
                          />
                        </div>
                      </>
                    )}

                    {formData.tipo === 'digital' && (
                      <>
                        <div>
                          <label className="block text-sm font-medium mb-2">
                            URL de Descarga
                          </label>
                          <input
                            type="text"
                            value={formData.descarga_url}
                            onChange={(e) => setFormData({ ...formData, descarga_url: e.target.value })}
                            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-2">
                            Límite de Descargas
                          </label>
                          <input
                            type="number"
                            value={formData.descarga_limite}
                            onChange={(e) => setFormData({ ...formData, descarga_limite: e.target.value })}
                            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Submit Buttons */}
                <div className="flex justify-end space-x-3 mt-6 pt-6 border-t">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      resetForm();
                    }}
                    className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
                  >
                    <FaSave className="mr-2" />
                    {editingProduct ? 'Actualizar' : 'Crear'} Producto
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductManager;
