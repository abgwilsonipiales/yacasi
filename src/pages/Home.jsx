import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TypeAnimation } from 'react-type-animation';
import { 
  FaGavel, FaLock, FaUsers, FaBookOpen, FaPhone, FaWhatsapp, FaEnvelope,
  FaShieldAlt, FaChartLine, FaGraduationCap, FaCalendarAlt, FaLaptop,
  FaStar, FaQuoteLeft, FaArrowRight, FaPlay, FaCheckCircle
} from 'react-icons/fa';

const Home = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-blue-900 via-blue-800 to-blue-700 text-white py-20">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Servicios Jurídicos Profesionales
            </h1>
            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto">
              Expertos en derecho penal, civil, comercial y más. 
              Protegemos tus derechos con experiencia y dedicación.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/contact"
                className="bg-yellow-500 hover:bg-yellow-600 text-black px-8 py-4 rounded-lg font-semibold text-lg transition-colors"
              >
                Consulta Gratuita
              </Link>
              <Link
                to="/services"
                className="border-2 border-white hover:bg-white hover:text-blue-900 px-8 py-4 rounded-lg font-semibold text-lg transition-colors"
              >
                Ver Servicios
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Services Preview */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Nuestros Servicios
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Ofrecemos asesoría legal especializada en múltiples áreas del derecho
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: <FaGavel className="text-4xl text-red-500" />,
                title: "Derecho Penal",
                description: "Defensa en casos penales con experiencia comprobada"
              },
              {
                icon: <FaLock className="text-4xl text-blue-500" />,
                title: "Derecho Civil",
                description: "Contratos, familia, sucesiones y más"
              },
              {
                icon: <FaUsers className="text-4xl text-green-500" />,
                title: "Derecho Comercial",
                description: "Asesoría empresarial y comercial"
              },
              {
                icon: <FaBookOpen className="text-4xl text-purple-500" />,
                title: "Consultas IA",
                description: "Consultas rápidas con inteligencia artificial"
              }
            ].map((service, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className="text-center mb-4">{service.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2 text-center">
                  {service.title}
                </h3>
                <p className="text-gray-600 text-center">{service.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Enhanced Contact CTA */}
      <section className="py-20 bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-10 left-10 w-40 h-40 bg-yellow-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
          <div className="absolute bottom-10 right-10 w-40 h-40 bg-green-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <span className="inline-block bg-yellow-500 text-black px-4 py-2 rounded-full text-sm font-semibold mb-4">
              📞 Contacto Inmediato
            </span>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              ¿Necesitas Asesoría Legal Urgente?
            </h2>
            <p className="text-xl mb-8 max-w-3xl mx-auto">
              No esperes más. Contáctanos ahora y recibe una <span className="text-yellow-400 font-semibold">consulta gratuita</span> con nuestros expertos. 
              Estamos disponibles 24/7 para emergencias legales.
            </p>
            
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <FaPhone className="h-8 w-8" />
                </div>
                <h3 className="font-semibold mb-1">Llamada Directa</h3>
                <p className="text-blue-200 text-sm">Respuesta inmediata</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  <FaWhatsapp className="h-8 w-8" />
                </div>
                <h3 className="font-semibold mb-1">WhatsApp</h3>
                <p className="text-blue-200 text-sm">Chat en tiempo real</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  <FaEnvelope className="h-8 w-8 text-black" />
                </div>
                <h3 className="font-semibold mb-1">Consulta Online</h3>
                <p className="text-blue-200 text-sm">Formulario detallado</p>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="tel:+593988835269"
                className="group bg-green-600 hover:bg-green-700 px-8 py-4 rounded-lg font-semibold text-lg flex items-center justify-center transition-all duration-300 transform hover:scale-105"
              >
                <FaPhone className="mr-2 group-hover:animate-pulse" /> Llamar Ahora
              </a>
              <a
                href="https://wa.me/593988835269"
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-green-500 hover:bg-green-600 px-8 py-4 rounded-lg font-semibold text-lg flex items-center justify-center transition-all duration-300 transform hover:scale-105"
              >
                <FaWhatsapp className="mr-2 group-hover:animate-bounce" /> WhatsApp
              </a>
              <Link
                to="/contact"
                className="group bg-yellow-500 hover:bg-yellow-600 text-black px-8 py-4 rounded-lg font-semibold text-lg flex items-center justify-center transition-all duration-300 transform hover:scale-105"
              >
                <FaEnvelope className="mr-2" /> Consulta Gratis
                <FaArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            
            <div className="mt-8 text-center">
              <p className="text-blue-200 text-sm">
                ⚡ Respuesta garantizada en menos de 30 minutos • 🛡️ Confidencialidad absoluta
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;
