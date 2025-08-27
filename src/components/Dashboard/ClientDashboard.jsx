import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { 
  FaShoppingCart, FaGraduationCap, FaCalendarAlt, 
  FaFileAlt, FaHistory, FaCreditCard, FaUserCircle,
  FaDownload, FaBell, FaChartBar
} from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8787/api';

const ClientDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [orders, setOrders] = useState([]);
  const [courses, setCourses] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [downloads, setDownloads] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalSpent: 0,
    coursesEnrolled: 0,
    appointmentsCompleted: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [ordersRes, coursesRes, appointmentsRes, notificationsRes, statsRes] = await Promise.all([
        axios.get(`${API_URL}/orders/my-orders`),
        axios.get(`${API_URL}/courses/my-courses`),
        axios.get(`${API_URL}/appointments/my-appointments`),
        axios.get(`${API_URL}/notifications`),
        axios.get(`${API_URL}/users/stats`)
      ]);
      
      setOrders(ordersRes.data || []);
      setCourses(coursesRes.data || []);
      setAppointments(appointmentsRes.data || []);
      setNotifications(notificationsRes.data || []);
      setStats(statsRes.data || stats);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (itemId, itemType) => {
    try {
      const response = await axios.get(`${API_URL}/downloads/${itemType}/${itemId}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${itemType}-${itemId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Descarga iniciada');
    } catch (error) {
      toast.error('Error al descargar archivo');
    }
  };

  const StatCard = ({ icon: Icon, title, value, subtitle, color }) => (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm">{title}</p>
          <p className="text-2xl font-bold mt-2">{value}</p>
          {subtitle && <p className="text-gray-500 text-xs mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-full ${color} bg-opacity-10`}>
          <Icon className={`text-xl ${color.replace('bg-', 'text-')}`} />
        </div>
      </div>
    </div>
  );

  const TabButton = ({ active, onClick, children }) => (
    <button
      onClick={onClick}
      className={`px-4 py-2 font-medium transition-colors ${
        active
          ? 'text-blue-600 border-b-2 border-blue-600'
          : 'text-gray-600 hover:text-gray-800'
      }`}
    >
      {children}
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
          <h1 className="text-3xl font-bold text-gray-800">Mi Dashboard</h1>
          <p className="text-gray-600 mt-2">Bienvenido {user?.nombre}, gestiona tu cuenta y servicios</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={FaShoppingCart}
            title="Compras Totales"
            value={stats.totalOrders}
            subtitle={`$${stats.totalSpent} gastados`}
            color="bg-blue-600"
          />
          <StatCard
            icon={FaGraduationCap}
            title="Cursos Inscritos"
            value={stats.coursesEnrolled}
            subtitle="En progreso"
            color="bg-green-600"
          />
          <StatCard
            icon={FaCalendarAlt}
            title="Citas Completadas"
            value={stats.appointmentsCompleted}
            subtitle="Este mes"
            color="bg-purple-600"
          />
          <StatCard
            icon={FaCreditCard}
            title="Créditos"
            value={user?.credits || 0}
            subtitle="Disponibles"
            color="bg-yellow-600"
          />
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="border-b px-6">
            <div className="flex space-x-6">
              <TabButton
                active={activeTab === 'overview'}
                onClick={() => setActiveTab('overview')}
              >
                Resumen
              </TabButton>
              <TabButton
                active={activeTab === 'orders'}
                onClick={() => setActiveTab('orders')}
              >
                Pedidos
              </TabButton>
              <TabButton
                active={activeTab === 'courses'}
                onClick={() => setActiveTab('courses')}
              >
                Cursos
              </TabButton>
              <TabButton
                active={activeTab === 'appointments'}
                onClick={() => setActiveTab('appointments')}
              >
                Citas
              </TabButton>
              <TabButton
                active={activeTab === 'downloads'}
                onClick={() => setActiveTab('downloads')}
              >
                Descargas
              </TabButton>
            </div>
          </div>

          <div className="p-6">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Quick Actions */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Acciones Rápidas</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <button className="p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition">
                      <FaShoppingCart className="text-blue-600 text-xl mx-auto mb-2" />
                      <span className="text-sm">Nueva Compra</span>
                    </button>
                    <button className="p-4 bg-green-50 rounded-lg hover:bg-green-100 transition">
                      <FaCalendarAlt className="text-green-600 text-xl mx-auto mb-2" />
                      <span className="text-sm">Agendar Cita</span>
                    </button>
                    <button className="p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition">
                      <FaGraduationCap className="text-purple-600 text-xl mx-auto mb-2" />
                      <span className="text-sm">Ver Cursos</span>
                    </button>
                    <button className="p-4 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition">
                      <FaDownload className="text-yellow-600 text-xl mx-auto mb-2" />
                      <span className="text-sm">Mis Descargas</span>
                    </button>
                  </div>
                </div>

                {/* Recent Notifications */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Notificaciones Recientes</h3>
                  <div className="space-y-3">
                    {notifications.slice(0, 5).map((notification) => (
                      <div key={notification.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                        <FaBell className="text-gray-400 mt-1" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">{notification.titulo}</p>
                          <p className="text-xs text-gray-500">{notification.mensaje}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(notification.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Orders Tab */}
            {activeTab === 'orders' && (
              <div>
                <h3 className="text-lg font-semibold mb-4">Historial de Pedidos</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Número
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Fecha
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Total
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
                      {orders.map((order) => (
                        <tr key={order.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            #{order.numero_pedido}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {new Date(order.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            ${order.total}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              order.estado === 'completado' ? 'bg-green-100 text-green-800' :
                              order.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {order.estado}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <button className="text-blue-600 hover:text-blue-800 text-sm">
                              Ver detalles
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Courses Tab */}
            {activeTab === 'courses' && (
              <div>
                <h3 className="text-lg font-semibold mb-4">Mis Cursos</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {courses.map((course) => (
                    <div key={course.id} className="border rounded-lg overflow-hidden hover:shadow-lg transition">
                      <img
                        src={course.imagen || '/placeholder-course.jpg'}
                        alt={course.titulo}
                        className="w-full h-40 object-cover"
                      />
                      <div className="p-4">
                        <h4 className="font-semibold mb-2">{course.titulo}</h4>
                        <div className="mb-3">
                          <div className="bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full"
                              style={{ width: `${course.progreso}%` }}
                            ></div>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">{course.progreso}% completado</p>
                        </div>
                        <button className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
                          Continuar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Appointments Tab */}
            {activeTab === 'appointments' && (
              <div>
                <h3 className="text-lg font-semibold mb-4">Mis Citas</h3>
                <div className="space-y-4">
                  {appointments.map((appointment) => (
                    <div key={appointment.id} className="border rounded-lg p-4 hover:shadow-md transition">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold">{appointment.servicio}</h4>
                          <p className="text-gray-600 text-sm mt-1">
                            {new Date(appointment.fecha_hora).toLocaleString()}
                          </p>
                          {appointment.notas && (
                            <p className="text-gray-500 text-sm mt-2">{appointment.notas}</p>
                          )}
                        </div>
                        <span className={`px-3 py-1 text-xs rounded-full ${
                          appointment.estado === 'confirmada' ? 'bg-green-100 text-green-800' :
                          appointment.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {appointment.estado}
                        </span>
                      </div>
                      {appointment.link_reunion && appointment.estado === 'confirmada' && (
                        <a
                          href={appointment.link_reunion}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block mt-3 text-blue-600 hover:text-blue-800 text-sm"
                        >
                          Unirse a la reunión →
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Downloads Tab */}
            {activeTab === 'downloads' && (
              <div>
                <h3 className="text-lg font-semibold mb-4">Mis Descargas</h3>
                <div className="space-y-3">
                  {downloads.map((download) => (
                    <div key={download.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                      <div className="flex items-center space-x-4">
                        <FaFileAlt className="text-gray-400 text-xl" />
                        <div>
                          <p className="font-medium">{download.nombre}</p>
                          <p className="text-sm text-gray-500">{download.tipo}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDownload(download.id, download.tipo)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <FaDownload />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientDashboard;
