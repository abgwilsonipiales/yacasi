import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { 
  FaUsers, FaDollarSign, FaChartLine, FaLink, 
  FaShareAlt, FaClipboard, FaDownload, FaEye
} from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8787/api';

const AffiliatePanel = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalClicks: 0,
    totalConversions: 0,
    totalEarnings: 0,
    pendingEarnings: 0,
    conversionRate: 0,
    activeLinks: 0
  });
  const [referrals, setReferrals] = useState([]);
  const [commissions, setCommissions] = useState([]);
  const [affiliateLinks, setAffiliateLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [newLinkProduct, setNewLinkProduct] = useState('');
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetchAffiliateData();
    fetchProducts();
  }, []);

  const fetchAffiliateData = async () => {
    try {
      const [statsRes, referralsRes, commissionsRes, linksRes] = await Promise.all([
        axios.get(`${API_URL}/affiliates/stats`),
        axios.get(`${API_URL}/affiliates/referrals`),
        axios.get(`${API_URL}/affiliates/commissions`),
        axios.get(`${API_URL}/affiliates/links`)
      ]);
      
      setStats(statsRes.data);
      setReferrals(referralsRes.data || []);
      setCommissions(commissionsRes.data || []);
      setAffiliateLinks(linksRes.data || []);
    } catch (error) {
      console.error('Error fetching affiliate data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${API_URL}/products`);
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const generateAffiliateLink = async () => {
    if (!newLinkProduct) {
      toast.error('Selecciona un producto');
      return;
    }

    try {
      const response = await axios.post(`${API_URL}/affiliates/generate-link`, {
        producto_id: newLinkProduct,
        codigo_afiliado: user.codigo_afiliado
      });
      
      setAffiliateLinks([response.data, ...affiliateLinks]);
      toast.success('Enlace generado exitosamente');
      setNewLinkProduct('');
    } catch (error) {
      toast.error('Error al generar enlace');
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copiado al portapapeles');
  };

  const downloadReport = async () => {
    try {
      const response = await axios.get(`${API_URL}/affiliates/report`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `reporte-afiliados-${new Date().toISOString()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Reporte descargado');
    } catch (error) {
      toast.error('Error al descargar reporte');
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
          <h1 className="text-3xl font-bold text-gray-800">Panel de Afiliados</h1>
          <p className="text-gray-600 mt-2">
            Código de afiliado: <span className="font-mono bg-gray-200 px-2 py-1 rounded">{user?.codigo_afiliado}</span>
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={FaEye}
            title="Clics Totales"
            value={stats.totalClicks}
            subtitle="Este mes"
            color="bg-blue-600"
          />
          <StatCard
            icon={FaUsers}
            title="Conversiones"
            value={stats.totalConversions}
            subtitle={`${stats.conversionRate}% tasa`}
            color="bg-green-600"
          />
          <StatCard
            icon={FaDollarSign}
            title="Ganancias Totales"
            value={`$${stats.totalEarnings}`}
            color="bg-yellow-600"
          />
          <StatCard
            icon={FaDollarSign}
            title="Por Cobrar"
            value={`$${stats.pendingEarnings}`}
            color="bg-purple-600"
          />
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="border-b px-6">
            <div className="flex space-x-6">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-4 border-b-2 font-medium transition ${
                  activeTab === 'overview' ? 'border-blue-600 text-blue-600' : 'border-transparent'
                }`}
              >
                Resumen
              </button>
              <button
                onClick={() => setActiveTab('links')}
                className={`py-4 border-b-2 font-medium transition ${
                  activeTab === 'links' ? 'border-blue-600 text-blue-600' : 'border-transparent'
                }`}
              >
                Enlaces
              </button>
              <button
                onClick={() => setActiveTab('referrals')}
                className={`py-4 border-b-2 font-medium transition ${
                  activeTab === 'referrals' ? 'border-blue-600 text-blue-600' : 'border-transparent'
                }`}
              >
                Referidos
              </button>
              <button
                onClick={() => setActiveTab('commissions')}
                className={`py-4 border-b-2 font-medium transition ${
                  activeTab === 'commissions' ? 'border-blue-600 text-blue-600' : 'border-transparent'
                }`}
              >
                Comisiones
              </button>
              <button
                onClick={() => setActiveTab('marketing')}
                className={`py-4 border-b-2 font-medium transition ${
                  activeTab === 'marketing' ? 'border-blue-600 text-blue-600' : 'border-transparent'
                }`}
              >
                Marketing
              </button>
            </div>
          </div>

          <div className="p-6">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Performance Chart */}
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="font-semibold mb-4">Rendimiento del Mes</h3>
                    <div className="h-64 flex items-center justify-center text-gray-400">
                      <FaChartLine className="text-6xl" />
                      <p className="ml-4">Gráfico de rendimiento</p>
                    </div>
                  </div>
                  
                  {/* Quick Actions */}
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="font-semibold mb-4">Acciones Rápidas</h3>
                    <div className="space-y-3">
                      <button
                        onClick={() => setActiveTab('links')}
                        className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
                      >
                        Generar Nuevo Enlace
                      </button>
                      <button
                        onClick={downloadReport}
                        className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700"
                      >
                        Descargar Reporte
                      </button>
                      <button className="w-full bg-purple-600 text-white py-2 rounded hover:bg-purple-700">
                        Solicitar Pago
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Links Tab */}
            {activeTab === 'links' && (
              <div>
                {/* Generate New Link */}
                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold mb-3">Generar Nuevo Enlace</h3>
                  <div className="flex space-x-3">
                    <select
                      value={newLinkProduct}
                      onChange={(e) => setNewLinkProduct(e.target.value)}
                      className="flex-1 px-4 py-2 border rounded-lg"
                    >
                      <option value="">Seleccionar producto...</option>
                      {products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.nombre}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={generateAffiliateLink}
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      Generar
                    </button>
                  </div>
                </div>
                
                {/* Links List */}
                <div className="space-y-4">
                  {affiliateLinks.map((link) => (
                    <div key={link.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-semibold">{link.producto_nombre}</h4>
                          <p className="text-gray-600 text-sm mt-1 font-mono break-all">
                            {link.url}
                          </p>
                          <div className="flex space-x-4 mt-2 text-sm text-gray-500">
                            <span>Clics: {link.clics}</span>
                            <span>Conversiones: {link.conversiones}</span>
                            <span>Ganancias: ${link.ganancias}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => copyToClipboard(link.url)}
                          className="ml-4 text-blue-600 hover:text-blue-800"
                        >
                          <FaClipboard />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Referrals Tab */}
            {activeTab === 'referrals' && (
              <div>
                <h3 className="font-semibold mb-4">Historial de Referidos</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Fecha
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Producto
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Cliente
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Monto
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Estado
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {referrals.map((referral) => (
                        <tr key={referral.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            {new Date(referral.fecha).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            {referral.producto}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            {referral.cliente}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            ${referral.monto}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              referral.estado === 'completado' ? 'bg-green-100 text-green-800' :
                              referral.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {referral.estado}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Commissions Tab */}
            {activeTab === 'commissions' && (
              <div>
                <h3 className="font-semibold mb-4">Historial de Comisiones</h3>
                <div className="space-y-4">
                  {commissions.map((commission) => (
                    <div key={commission.id} className="border rounded-lg p-4">
                      <div className="flex justify-between">
                        <div>
                          <p className="font-medium">Comisión #{commission.id}</p>
                          <p className="text-gray-600 text-sm">
                            {new Date(commission.fecha).toLocaleDateString()}
                          </p>
                          <p className="text-sm mt-1">Por referido de: {commission.producto}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-green-600">
                            ${commission.monto}
                          </p>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            commission.estado === 'pagado' ? 'bg-green-100 text-green-800' :
                            commission.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {commission.estado}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Marketing Tab */}
            {activeTab === 'marketing' && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-4">Materiales de Marketing</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="border rounded-lg p-4">
                      <FaShareAlt className="text-3xl text-blue-600 mb-2" />
                      <h4 className="font-medium mb-2">Banners Publicitarios</h4>
                      <p className="text-gray-600 text-sm mb-3">
                        Descarga banners optimizados para redes sociales y sitios web
                      </p>
                      <button className="text-blue-600 hover:text-blue-800 flex items-center">
                        <FaDownload className="mr-2" /> Descargar
                      </button>
                    </div>
                    
                    <div className="border rounded-lg p-4">
                      <FaLink className="text-3xl text-green-600 mb-2" />
                      <h4 className="font-medium mb-2">Plantillas de Email</h4>
                      <p className="text-gray-600 text-sm mb-3">
                        Emails pre-diseñados para promocionar productos
                      </p>
                      <button className="text-blue-600 hover:text-blue-800 flex items-center">
                        <FaDownload className="mr-2" /> Descargar
                      </button>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold mb-4">Consejos para Mejorar Conversiones</h3>
                  <div className="bg-blue-50 border-l-4 border-blue-600 p-4">
                    <ul className="space-y-2 text-sm">
                      <li>• Comparte enlaces en redes sociales con contenido de valor</li>
                      <li>• Crea reseñas detalladas de los productos que promocionas</li>
                      <li>• Utiliza los banners en tu sitio web o blog</li>
                      <li>• Incluye testimonios reales de clientes satisfechos</li>
                      <li>• Ofrece bonos exclusivos a través de tus enlaces</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AffiliatePanel;
