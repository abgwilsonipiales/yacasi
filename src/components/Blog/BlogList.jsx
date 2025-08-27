import React, { useState, useEffect } from 'react';
import { FaCalendar, FaUser, FaTag, FaComments, FaArrowRight, FaSearch } from 'react-icons/fa';
import axios from 'axios';
import { Link } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8787/api';

const BlogList = () => {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 9;

  useEffect(() => {
    fetchPosts();
    fetchCategories();
  }, [selectedCategory, currentPage]);

  const fetchPosts = async () => {
    try {
      const params = {
        page: currentPage,
        limit: postsPerPage,
        categoria: selectedCategory !== 'all' ? selectedCategory : undefined
      };
      const response = await axios.get(`${API_URL}/blog/posts`, { params });
      setPosts(response.data.posts || []);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API_URL}/blog/categories`);
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const filteredPosts = posts.filter(post =>
    post.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.resumen.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const BlogCard = ({ post }) => (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow">
      <div className="relative">
        <img
          src={post.imagen || '/placeholder-blog.jpg'}
          alt={post.titulo}
          className="w-full h-48 object-cover"
        />
        {post.destacado && (
          <span className="absolute top-4 left-4 bg-yellow-500 text-white px-3 py-1 rounded-full text-sm">
            Destacado
          </span>
        )}
      </div>
      
      <div className="p-6">
        <div className="flex items-center text-gray-500 text-sm mb-3 space-x-4">
          <span className="flex items-center">
            <FaCalendar className="mr-1" />
            {new Date(post.fecha_publicacion).toLocaleDateString()}
          </span>
          <span className="flex items-center">
            <FaUser className="mr-1" />
            {post.autor}
          </span>
        </div>
        
        <h3 className="font-bold text-xl mb-2 line-clamp-2 hover:text-blue-600 transition">
          <Link to={`/blog/${post.slug}`}>{post.titulo}</Link>
        </h3>
        
        <p className="text-gray-600 mb-4 line-clamp-3">{post.resumen}</p>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {post.categorias?.map((cat, index) => (
              <span key={index} className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-sm">
                {cat}
              </span>
            ))}
          </div>
          <Link
            to={`/blog/${post.slug}`}
            className="text-blue-600 hover:text-blue-800 flex items-center font-medium"
          >
            Leer más <FaArrowRight className="ml-2" />
          </Link>
        </div>
      </div>
    </div>
  );

  const RecentPost = ({ post }) => (
    <div className="flex space-x-4 mb-4">
      <img
        src={post.imagen || '/placeholder-blog.jpg'}
        alt={post.titulo}
        className="w-20 h-20 object-cover rounded"
      />
      <div>
        <h4 className="font-medium line-clamp-2 hover:text-blue-600">
          <Link to={`/blog/${post.slug}`}>{post.titulo}</Link>
        </h4>
        <p className="text-gray-500 text-sm">
          {new Date(post.fecha_publicacion).toLocaleDateString()}
        </p>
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
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Nuestro Blog</h1>
          <p className="text-gray-600 text-lg">
            Artículos, noticias y recursos para mantenerte informado
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-12">
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar artículos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-3 pl-12 border rounded-lg focus:outline-none focus:border-blue-500"
            />
            <FaSearch className="absolute left-4 top-4 text-gray-400" />
          </div>
        </div>

        <div className="flex gap-8">
          {/* Main Content */}
          <div className="flex-1">
            {/* Category Filter */}
            <div className="mb-8">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`px-4 py-2 rounded-full transition ${
                    selectedCategory === 'all'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Todos
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={`px-4 py-2 rounded-full transition ${
                      selectedCategory === cat.slug
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {cat.nombre}
                  </button>
                ))}
              </div>
            </div>

            {/* Blog Grid */}
            {filteredPosts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                {filteredPosts.map((post) => (
                  <BlogCard key={post.id} post={post} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No se encontraron artículos</p>
              </div>
            )}

            {/* Pagination */}
            {filteredPosts.length > 0 && (
              <div className="flex justify-center space-x-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border rounded hover:bg-gray-100 disabled:opacity-50"
                >
                  Anterior
                </button>
                <span className="px-4 py-2">
                  Página {currentPage}
                </span>
                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={filteredPosts.length < postsPerPage}
                  className="px-4 py-2 border rounded hover:bg-gray-100 disabled:opacity-50"
                >
                  Siguiente
                </button>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="w-80 hidden lg:block">
            {/* Recent Posts */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h3 className="font-bold text-lg mb-4">Artículos Recientes</h3>
              {posts.slice(0, 5).map((post) => (
                <RecentPost key={post.id} post={post} />
              ))}
            </div>

            {/* Newsletter */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg shadow-md p-6 text-white">
              <h3 className="font-bold text-lg mb-2">Suscríbete al Newsletter</h3>
              <p className="text-blue-100 mb-4">
                Recibe las últimas noticias y actualizaciones directamente en tu correo
              </p>
              <input
                type="email"
                placeholder="Tu correo electrónico"
                className="w-full px-4 py-2 rounded text-gray-800 mb-3"
              />
              <button className="w-full bg-white text-blue-600 py-2 rounded hover:bg-gray-100 font-medium">
                Suscribirse
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlogList;
