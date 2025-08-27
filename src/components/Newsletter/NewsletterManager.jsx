import React, { useState, useEffect } from 'react';
import { 
  FaEnvelope, FaUsers, FaPaperPlane, FaChartBar, 
  FaTag, FaPlus, FaEdit, FaTrash, FaEye 
} from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8787/api';

const NewsletterManager = () => {
  const [activeTab, setActiveTab] = useState('campaigns');
  const [campaigns, setCampaigns] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [stats, setStats] = useState({
    totalSubscribers: 0,
    activeSubscribers: 0,
    totalCampaigns: 0,
    avgOpenRate: 0,
    avgClickRate: 0
  });
  const [newCampaign, setNewCampaign] = useState({
    nombre: '',
    asunto: '',
    contenido: '',
    segmento: 'all',
    programado: false,
    fecha_envio: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [campaignsRes, subscribersRes, templatesRes, statsRes] = await Promise.all([
        axios.get(`${API_URL}/newsletter/campaigns`),
        axios.get(`${API_URL}/newsletter/subscribers`),
        axios.get(`${API_URL}/newsletter/templates`),
        axios.get(`${API_URL}/newsletter/stats`)
      ]);
      
      setCampaigns(campaignsRes.data || []);
      setSubscribers(subscribersRes.data || []);
      setTemplates(templatesRes.data || []);
      setStats(statsRes.data || stats);
    } catch (error) {
      console.error('Error fetching newsletter data:', error);
    } finally {
      setLoading(false);
    }
  };

  const createCampaign = async () => {
    if (!newCampaign.nombre || !newCampaign.asunto || !newCampaign.contenido) {
      toast.error('Por favor completa todos los campos requeridos');
      return;
    }

    try {
      const response = await axios.post(`${API_URL}/newsletter/campaigns`, newCampaign);
      setCampaigns([response.data, ...campaigns]);
      toast.success('Campaña creada exitosamente');
      setNewCampaign({
        nombre: '',
        asunto: '',
        contenido: '',
        segmento: 'all',
        programado: false,
        fecha_envio: ''
      });
    } catch (error) {
      toast.error('Error al crear campaña');
    }
  };

  const sendCampaign = async (campaignId) => {
    if (!window.confirm('¿Estás seguro de enviar esta campaña?')) return;

    try {
      await axios.post(`${API_URL}/newsletter/campaigns/${campaignId}/send`);
      toast.success('Campaña enviada exitosamente');
      fetchData();
    } catch (error) {
      toast.error('Error al enviar campaña');
    }
  };

  const deleteCampaign = async (campaignId) => {
    if (!window.confirm('¿Estás seguro de eliminar esta campaña?')) return;

    try {
      await axios.delete(`${API_URL}/newsletter/campaigns/${campaignId}`);
      setCampaigns(campaigns.filter(c => c.id !== campaignId));
      toast.success('Campaña eliminada');
    } catch (error) {
      toast.error('Error al eliminar campaña');
    }
  };

  const exportSubscribers = async () => {
    try {
      const response = await axios.get(`${API_URL}/newsletter/subscribers/export`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'subscribers.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Suscriptores exportados');
    } catch (error) {
      toast.error('Error al exportar suscriptores');
    }
  };

  const StatCard = ({ icon: Icon, title, value, subtitle, color }) => (
    <div className="bg-white rounded-lg shadow-md p-6">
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
        <h1 className="text-3xl font-bold text-gray-800">Gestor de Newsletter</h1>
        <p className="text-gray-600 mt-2">Administra tus campañas de email y suscriptores</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <StatCard
          icon={FaUsers}
          title="Total Suscriptores"
          value={stats.totalSubscribers}
          color="bg-blue-600"
        />
        <StatCard
          icon={FaUsers}
          title="Activos"
          value={stats.activeSubscribers}
          subtitle="Suscriptores activos"
          color="bg-green-600"
        />
        <StatCard
          icon={FaEnvelope}
          title="Campañas"
          value={stats.totalCampaigns}
          subtitle="Total enviadas"
          color="bg-purple-600"
        />
        <StatCard
          icon={FaChartBar}
          title="Tasa Apertura"
          value={`${stats.avgOpenRate}%`}
          subtitle="Promedio"
          color="bg-yellow-600"
        />
        <StatCard
          icon={FaChartBar}
          title="Tasa Clicks"
          value={`${stats.avgClickRate}%`}
          subtitle="Promedio"
          color="bg-red-600"
        />
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="border-b px-6">
          <div className="flex space-x-6">
            <button
              onClick={() => setActiveTab('campaigns')}
              className={`py-4 border-b-2 font-medium transition ${
                activeTab === 'campaigns' ? 'border-blue-600 text-blue-600' : 'border-transparent'
              }`}
            >
              Campañas
            </button>
            <button
              onClick={() => setActiveTab('subscribers')}
              className={`py-4 border-b-2 font-medium transition ${
                activeTab === 'subscribers' ? 'border-blue-600 text-blue-600' : 'border-transparent'
              }`}
            >
              Suscriptores
            </button>
            <button
              onClick={() => setActiveTab('templates')}
              className={`py-4 border-b-2 font-medium transition ${
                activeTab === 'templates' ? 'border-blue-600 text-blue-600' : 'border-transparent'
              }`}
            >
              Plantillas
            </button>
            <button
              onClick={() => setActiveTab('create')}
              className={`py-4 border-b-2 font-medium transition ${
                activeTab === 'create' ? 'border-blue-600 text-blue-600' : 'border-transparent'
              }`}
            >
              Nueva Campaña
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Campaigns Tab */}
          {activeTab === 'campaigns' && (
            <div>
              <div className="flex justify-between mb-4">
                <h3 className="text-lg font-semibold">Historial de Campañas</h3>
                <button
                  onClick={() => setActiveTab('create')}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
                >
                  <FaPlus className="mr-2" /> Nueva Campaña
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Nombre
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Asunto
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Estado
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Enviados
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Apertura
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Clicks
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {campaigns.map((campaign) => (
                      <tr key={campaign.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {campaign.nombre}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {campaign.asunto}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            campaign.estado === 'enviado' ? 'bg-green-100 text-green-800' :
                            campaign.estado === 'programado' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {campaign.estado}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {campaign.enviados || 0}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {campaign.tasa_apertura || 0}%
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {campaign.tasa_clicks || 0}%
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex space-x-2">
                            {campaign.estado === 'borrador' && (
                              <>
                                <button
                                  onClick={() => sendCampaign(campaign.id)}
                                  className="text-green-600 hover:text-green-800"
                                  title="Enviar"
                                >
                                  <FaPaperPlane />
                                </button>
                                <button
                                  className="text-blue-600 hover:text-blue-800"
                                  title="Editar"
                                >
                                  <FaEdit />
                                </button>
                              </>
                            )}
                            <button
                              className="text-gray-600 hover:text-gray-800"
                              title="Vista previa"
                            >
                              <FaEye />
                            </button>
                            <button
                              onClick={() => deleteCampaign(campaign.id)}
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
          )}

          {/* Subscribers Tab */}
          {activeTab === 'subscribers' && (
            <div>
              <div className="flex justify-between mb-4">
                <h3 className="text-lg font-semibold">Lista de Suscriptores</h3>
                <button
                  onClick={exportSubscribers}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                >
                  Exportar CSV
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Nombre
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Estado
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Fecha Suscripción
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Tags
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {subscribers.map((subscriber) => (
                      <tr key={subscriber.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {subscriber.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {subscriber.nombre || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            subscriber.activo ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {subscriber.activo ? 'Activo' : 'Inactivo'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {new Date(subscriber.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-1">
                            {subscriber.tags?.map((tag, index) => (
                              <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Templates Tab */}
          {activeTab === 'templates' && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Plantillas de Email</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {templates.map((template) => (
                  <div key={template.id} className="border rounded-lg p-4 hover:shadow-md transition">
                    <h4 className="font-semibold mb-2">{template.nombre}</h4>
                    <p className="text-gray-600 text-sm mb-3">{template.descripcion}</p>
                    <div className="flex justify-between">
                      <button className="text-blue-600 hover:text-blue-800">
                        Usar plantilla
                      </button>
                      <button className="text-gray-600 hover:text-gray-800">
                        Vista previa
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Create Campaign Tab */}
          {activeTab === 'create' && (
            <div className="max-w-3xl mx-auto">
              <h3 className="text-lg font-semibold mb-4">Crear Nueva Campaña</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Nombre de la Campaña</label>
                  <input
                    type="text"
                    value={newCampaign.nombre}
                    onChange={(e) => setNewCampaign({ ...newCampaign, nombre: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
                    placeholder="Ej: Newsletter Semanal"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Asunto del Email</label>
                  <input
                    type="text"
                    value={newCampaign.asunto}
                    onChange={(e) => setNewCampaign({ ...newCampaign, asunto: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
                    placeholder="Ej: ¡Novedades de la semana!"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Segmento</label>
                  <select
                    value={newCampaign.segmento}
                    onChange={(e) => setNewCampaign({ ...newCampaign, segmento: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
                  >
                    <option value="all">Todos los suscriptores</option>
                    <option value="active">Solo activos</option>
                    <option value="new">Nuevos suscriptores</option>
                    <option value="engaged">Más comprometidos</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Contenido del Email</label>
                  <textarea
                    value={newCampaign.contenido}
                    onChange={(e) => setNewCampaign({ ...newCampaign, contenido: e.target.value })}
                    className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:border-blue-500"
                    rows="10"
                    placeholder="Escribe el contenido de tu email..."
                  />
                </div>
                
                <div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={newCampaign.programado}
                      onChange={(e) => setNewCampaign({ ...newCampaign, programado: e.target.checked })}
                      className="mr-2"
                    />
                    <span className="text-sm">Programar envío</span>
                  </label>
                </div>
                
                {newCampaign.programado && (
                  <div>
                    <label className="block text-sm font-medium mb-2">Fecha y Hora de Envío</label>
                    <input
                      type="datetime-local"
                      value={newCampaign.fecha_envio}
                      onChange={(e) => setNewCampaign({ ...newCampaign, fecha_envio: e.target.value })}
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>
                )}
                
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    onClick={() => setActiveTab('campaigns')}
                    className="px-6 py-2 border rounded-lg hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={createCampaign}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    {newCampaign.programado ? 'Programar Campaña' : 'Crear y Enviar'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NewsletterManager;
