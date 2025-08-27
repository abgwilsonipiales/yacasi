import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { FaCreditCard, FaPaypal, FaLock, FaCheck, FaArrowLeft } from 'react-icons/fa';
import { SiStripe } from 'react-icons/si';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8787/api';

const Checkout = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [orderData, setOrderData] = useState({
    direccion_envio: {
      direccion: '',
      ciudad: '',
      estado: '',
      codigo_postal: '',
      pais: 'México',
      telefono: ''
    },
    direccion_facturacion: {
      misma_envio: true,
      direccion: '',
      ciudad: '',
      estado: '',
      codigo_postal: '',
      pais: 'México'
    },
    metodo_pago: 'tarjeta',
    datos_pago: {
      numero_tarjeta: '',
      nombre_titular: '',
      fecha_expiracion: '',
      cvv: ''
    },
    notas: '',
    codigo_cupon: ''
  });
  const [totals, setTotals] = useState({
    subtotal: 0,
    descuento: 0,
    envio: 0,
    impuestos: 0,
    total: 0
  });

  useEffect(() => {
    fetchCartItems();
  }, []);

  const fetchCartItems = async () => {
    try {
      const response = await axios.get(`${API_URL}/cart`);
      setCartItems(response.data.items || []);
      calculateTotals(response.data.items || []);
    } catch (error) {
      console.error('Error fetching cart:', error);
      toast.error('Error al cargar el carrito');
    }
  };

  const calculateTotals = (items) => {
    const subtotal = items.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    const descuento = 0; // Calculate based on coupons
    const envio = subtotal > 500 ? 0 : 99; // Free shipping over $500
    const impuestos = subtotal * 0.16; // 16% tax
    const total = subtotal - descuento + envio + impuestos;
    
    setTotals({ subtotal, descuento, envio, impuestos, total });
  };

  const handleInputChange = (section, field, value) => {
    setOrderData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const applyCoupon = async () => {
    if (!orderData.codigo_cupon) return;
    
    try {
      const response = await axios.post(`${API_URL}/coupons/apply`, {
        codigo: orderData.codigo_cupon,
        total: totals.subtotal
      });
      
      const descuento = response.data.descuento;
      setTotals(prev => ({
        ...prev,
        descuento,
        total: prev.subtotal - descuento + prev.envio + prev.impuestos
      }));
      toast.success('Cupón aplicado exitosamente');
    } catch (error) {
      toast.error('Cupón inválido o expirado');
    }
  };

  const processPayment = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/orders/create`, {
        ...orderData,
        items: cartItems,
        totals
      });
      
      if (response.data.success) {
        toast.success('Pedido realizado exitosamente');
        // Clear cart
        await axios.delete(`${API_URL}/cart/clear`);
        navigate(`/pedido-confirmado/${response.data.order_id}`);
      }
    } catch (error) {
      toast.error('Error al procesar el pago');
    } finally {
      setLoading(false);
    }
  };

  const StepIndicator = () => (
    <div className="flex justify-between mb-8">
      {['Envío', 'Pago', 'Confirmación'].map((label, index) => (
        <div key={index} className="flex-1">
          <div className="relative">
            <div className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center ${
              step > index + 1 ? 'bg-green-500 text-white' :
              step === index + 1 ? 'bg-blue-600 text-white' :
              'bg-gray-300 text-gray-600'
            }`}>
              {step > index + 1 ? <FaCheck /> : index + 1}
            </div>
            {index < 2 && (
              <div className={`absolute top-5 left-1/2 w-full h-0.5 ${
                step > index + 1 ? 'bg-green-500' : 'bg-gray-300'
              }`} />
            )}
          </div>
          <p className="text-center mt-2 text-sm font-medium">{label}</p>
        </div>
      ))}
    </div>
  );

  const ShippingForm = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold mb-4">Información de Envío</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-2">Dirección</label>
          <input
            type="text"
            value={orderData.direccion_envio.direccion}
            onChange={(e) => handleInputChange('direccion_envio', 'direccion', e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-2">Ciudad</label>
          <input
            type="text"
            value={orderData.direccion_envio.ciudad}
            onChange={(e) => handleInputChange('direccion_envio', 'ciudad', e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-2">Estado</label>
          <input
            type="text"
            value={orderData.direccion_envio.estado}
            onChange={(e) => handleInputChange('direccion_envio', 'estado', e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-2">Código Postal</label>
          <input
            type="text"
            value={orderData.direccion_envio.codigo_postal}
            onChange={(e) => handleInputChange('direccion_envio', 'codigo_postal', e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-2">Teléfono</label>
          <input
            type="tel"
            value={orderData.direccion_envio.telefono}
            onChange={(e) => handleInputChange('direccion_envio', 'telefono', e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
            required
          />
        </div>
      </div>
      
      <div>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={orderData.direccion_facturacion.misma_envio}
            onChange={(e) => handleInputChange('direccion_facturacion', 'misma_envio', e.target.checked)}
            className="mr-2"
          />
          <span className="text-sm">La dirección de facturación es la misma que la de envío</span>
        </label>
      </div>
    </div>
  );

  const PaymentForm = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold mb-4">Método de Pago</h2>
      
      {/* Payment Method Selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <button
          onClick={() => setOrderData(prev => ({ ...prev, metodo_pago: 'tarjeta' }))}
          className={`p-4 border rounded-lg flex flex-col items-center ${
            orderData.metodo_pago === 'tarjeta' ? 'border-blue-600 bg-blue-50' : ''
          }`}
        >
          <FaCreditCard className="text-2xl mb-2" />
          <span>Tarjeta de Crédito</span>
        </button>
        
        <button
          onClick={() => setOrderData(prev => ({ ...prev, metodo_pago: 'paypal' }))}
          className={`p-4 border rounded-lg flex flex-col items-center ${
            orderData.metodo_pago === 'paypal' ? 'border-blue-600 bg-blue-50' : ''
          }`}
        >
          <FaPaypal className="text-2xl mb-2 text-blue-700" />
          <span>PayPal</span>
        </button>
        
        <button
          onClick={() => setOrderData(prev => ({ ...prev, metodo_pago: 'stripe' }))}
          className={`p-4 border rounded-lg flex flex-col items-center ${
            orderData.metodo_pago === 'stripe' ? 'border-blue-600 bg-blue-50' : ''
          }`}
        >
          <SiStripe className="text-2xl mb-2 text-purple-600" />
          <span>Stripe</span>
        </button>
      </div>
      
      {/* Card Details */}
      {orderData.metodo_pago === 'tarjeta' && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Número de Tarjeta</label>
            <input
              type="text"
              placeholder="1234 5678 9012 3456"
              value={orderData.datos_pago.numero_tarjeta}
              onChange={(e) => handleInputChange('datos_pago', 'numero_tarjeta', e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
              maxLength="19"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Nombre del Titular</label>
            <input
              type="text"
              value={orderData.datos_pago.nombre_titular}
              onChange={(e) => handleInputChange('datos_pago', 'nombre_titular', e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Fecha de Expiración</label>
              <input
                type="text"
                placeholder="MM/YY"
                value={orderData.datos_pago.fecha_expiracion}
                onChange={(e) => handleInputChange('datos_pago', 'fecha_expiracion', e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
                maxLength="5"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">CVV</label>
              <input
                type="text"
                placeholder="123"
                value={orderData.datos_pago.cvv}
                onChange={(e) => handleInputChange('datos_pago', 'cvv', e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
                maxLength="4"
              />
            </div>
          </div>
        </div>
      )}
      
      {/* Security Badge */}
      <div className="flex items-center justify-center p-4 bg-gray-50 rounded-lg">
        <FaLock className="text-green-600 mr-2" />
        <span className="text-sm text-gray-600">Tu información de pago está protegida con encriptación SSL</span>
      </div>
    </div>
  );

  const OrderSummary = () => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-bold mb-4">Resumen del Pedido</h3>
      
      {/* Cart Items */}
      <div className="space-y-3 mb-4">
        {cartItems.map((item) => (
          <div key={item.id} className="flex justify-between text-sm">
            <span>{item.nombre} x{item.cantidad}</span>
            <span>${(item.precio * item.cantidad).toFixed(2)}</span>
          </div>
        ))}
      </div>
      
      <div className="border-t pt-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span>Subtotal</span>
          <span>${totals.subtotal.toFixed(2)}</span>
        </div>
        {totals.descuento > 0 && (
          <div className="flex justify-between text-sm text-green-600">
            <span>Descuento</span>
            <span>-${totals.descuento.toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between text-sm">
          <span>Envío</span>
          <span>{totals.envio === 0 ? 'Gratis' : `$${totals.envio.toFixed(2)}`}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span>Impuestos</span>
          <span>${totals.impuestos.toFixed(2)}</span>
        </div>
      </div>
      
      <div className="border-t pt-4 mt-4">
        <div className="flex justify-between font-bold text-lg">
          <span>Total</span>
          <span>${totals.total.toFixed(2)}</span>
        </div>
      </div>
      
      {/* Coupon */}
      <div className="mt-6">
        <div className="flex space-x-2">
          <input
            type="text"
            placeholder="Código de cupón"
            value={orderData.codigo_cupon}
            onChange={(e) => setOrderData(prev => ({ ...prev, codigo_cupon: e.target.value }))}
            className="flex-1 px-3 py-2 border rounded"
          />
          <button
            onClick={applyCoupon}
            className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
          >
            Aplicar
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <h1 className="text-3xl font-bold mb-8">Finalizar Compra</h1>
        
        <StepIndicator />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              {step === 1 && <ShippingForm />}
              {step === 2 && <PaymentForm />}
              {step === 3 && (
                <div className="text-center py-8">
                  <h2 className="text-2xl font-bold mb-4">Confirma tu Pedido</h2>
                  <p className="text-gray-600 mb-6">
                    Por favor revisa que toda la información sea correcta antes de confirmar tu pedido.
                  </p>
                  <button
                    onClick={processPayment}
                    disabled={loading}
                    className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50"
                  >
                    {loading ? 'Procesando...' : 'Confirmar y Pagar'}
                  </button>
                </div>
              )}
              
              {/* Navigation Buttons */}
              <div className="flex justify-between mt-8">
                {step > 1 && (
                  <button
                    onClick={() => setStep(step - 1)}
                    className="flex items-center text-gray-600 hover:text-gray-800"
                  >
                    <FaArrowLeft className="mr-2" /> Anterior
                  </button>
                )}
                {step < 3 && (
                  <button
                    onClick={() => setStep(step + 1)}
                    className="ml-auto bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
                  >
                    Siguiente
                  </button>
                )}
              </div>
            </div>
          </div>
          
          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <OrderSummary />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
