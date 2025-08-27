import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { 
  FaUsers, FaShoppingCart, FaChartLine, FaDollarSign, 
  FaBox, FaBlog, FaGraduationCap, FaEnvelope,
  FaCalendarAlt, FaClipboardList, FaCog, FaRobot
} from 'react-icons/fa';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8787/api';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    totalProducts: 0,
    pendingOrders: 0,
    activeUsers: 0,
    totalCourses: 0,
    totalAffiliates: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, ordersRes, usersRes] = await Promise.all([
        axios.get(`${API_URL}/analytics/dashboard`),
        axios.get(`${API_URL}/orders/recent`),
        axios.get(`${API_URL}/users/recent`)
      ]);
      
      setStats(statsRes.data);
      setRecentOrders(ordersRes.data);
      setRecentUsers(usersRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon: Icon, title, value, color, change }) => (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm">{title}</p>
          <p className="text-2xl font-bold mt-2">{value}</p>
          {change && (
            <p className={`text-sm mt-2 ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {change >= 0 ? '+' : ''}{change}% desde el último mes
            </p>
          )}
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          <Icon className="text-white text-xl" />
        </div>
      </div>
    </div>
  );

  const QuickAction = ({ icon: Icon, title, onClick, color }) => (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center p-4 rounded-lg ${color} text-white hover:opacity-90 transition-opacity`}
    >
      <Icon className="text-2xl mb-2" />
      <span className="text-sm">{title}</span>
    </button>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Dashboard Administrativo</h1>
          <p className="text-gray-600 mt-2">Bienvenido {user?.nombre}, aquí está el resumen de tu sistema</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={FaUsers}
            title="Total Usuarios"
            value={stats.totalUsers}
            color="bg-blue-600"
            change={12}
          />
          <StatCard
            icon={FaShoppingCart}
            title="Total Pedidos"
            value={stats.totalOrders}
            color="bg-green-600"
            change={8}
          />
          <StatCard
            icon={FaDollarSign}
            title="Ingresos"
            value={`$${stats.totalRevenue}`}
            color="bg-yellow-600"
            change={15}
          />
          <StatCard
            icon={FaBox}
            title="Productos"
            value={stats.totalProducts}
            color="bg-purple-600"
            change={5}
          />
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Acciones Rápidas</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <QuickAction
              icon={FaBox}
              title="Nuevo Producto"
              onClick={() => window.location.href = '/admin/productos/nuevo'}
              color="bg-blue-600"
            />
            <QuickAction
              icon={FaBlog}
              title="Nueva Entrada"
              onClick={() => window.location.href = '/admin/blog/nuevo'}
              color="bg-green-600"
            />
            <QuickAction
              icon={FaGraduationCap}
              title="Nuevo Curso"
              onClick={() => window.location.href = '/admin/cursos/nuevo'}
              color="bg-purple-600"
            />
            <QuickAction
              icon={FaEnvelope}
              title="Newsletter"
              onClick={() => window.location.href = '/admin/newsletter'}
              color="bg-yellow-600"
            />
            <QuickAction
              icon={FaUsers}
              title="Ver Usuarios"
              onClick={() => window.location.href = '/admin/usuarios'}
              color="bg-red-600"
            />
            <QuickAction
              icon={FaCog}
              title="Configuración"
              onClick={() => window.location.href = '/admin/configuracion'}
              color="bg-gray-600"
            />
          </div>
        </div>

        {/* Recent Orders and Users */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Recent Orders */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Pedidos Recientes</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">ID</th>
                    <th className="text-left py-2">Cliente</th>
                    <th className="text-left py-2">Total</th>
                    <th className="text-left py-2">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="border-b hover:bg-gray-50">
                      <td className="py-2">#{order.numero_pedido}</td>
                      <td className="py-2">{order.cliente}</td>
                      <td className="py-2">${order.total}</td>
                      <td className="py-2">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          order.estado === 'completado' ? 'bg-green-100 text-green-800' :
                          order.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {order.estado}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button className="mt-4 text-blue-600 hover:text-blue-800">
              Ver todos los pedidos →
            </button>
          </div>

          {/* Recent Users */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Usuarios Recientes</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Nombre</th>
                    <th className="text-left py-2">Email</th>
                    <th className="text-left py-2">Rol</th>
                    <th className="text-left py-2">Registro</th>
                  </tr>
                </thead>
                <tbody>
                  {recentUsers.map((user) => (
                    <tr key={user.id} className="border-b hover:bg-gray-50">
                      <td className="py-2">{user.nombre}</td>
                      <td className="py-2">{user.email}</td>
                      <td className="py-2">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          user.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                          user.role === 'afiliado' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="py-2">{new Date(user.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button className="mt-4 text-blue-600 hover:text-blue-800">
              Ver todos los usuarios →
            </button>
          </div>
        </div>

        {/* AI Assistant Section */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg shadow-md p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold mb-2">Asistente IA Integrado</h2>
              <p className="text-blue-100">Optimiza tu gestión con inteligencia artificial</p>
              <div className="mt-4 space-x-4">
                <button className="bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50">
                  Generar Reportes
                </button>
                <button className="bg-white text-purple-600 px-4 py-2 rounded-lg hover:bg-purple-50">
                  Análisis Predictivo
                </button>
                <button className="bg-white text-green-600 px-4 py-2 rounded-lg hover:bg-green-50">
                  Constructor Web IA
                </button>
              </div>
            </div>
            <FaRobot className="text-6xl opacity-20" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
