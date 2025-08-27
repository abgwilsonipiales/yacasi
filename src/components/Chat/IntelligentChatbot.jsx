import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaRobot, FaUser, FaPaperPlane, FaTimes, FaSpinner } from 'react-icons/fa';
import { toast } from 'react-hot-toast';

const IntelligentChatbot = () => {
  const [expanded, setExpanded] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  
  // Auto-scroll to last message
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);
  
  // Legal responses database
  const legalResponses = {
    penal: {
      keywords: ['penal', 'delito', 'crimen', 'defensa', 'acusación'],
      response: "En casos de derecho penal, es crucial contar con representación legal desde el inicio. Ofrecemos defensa penal integral, asegurando que sus derechos sean respetados durante todo el procedimiento. ¿Desea programar una consulta para analizar su caso?"
    },
    civil: {
      keywords: ['civil', 'contrato', 'demanda', 'obligación', 'propiedad'],
      response: "Para asuntos de derecho civil como contratos, obligaciones o demandas, ofrecemos asesoría completa. Cada caso civil requiere un análisis detallado. Le recomendamos agendar una consulta para evaluar su situación y ofrecerle las mejores estrategias legales."
    },
    transito: {
      keywords: ['tránsito', 'accidente', 'multa', 'licencia', 'vehículo'],
      response: "En asuntos de tránsito, podemos ayudarle con impugnaciones de multas, defensa en accidentes o procesos administrativos. Estos casos requieren actuar con rapidez. ¿Le gustaría programar una consulta?"
    },
    laboral: {
      keywords: ['laboral', 'trabajo', 'despido', 'contrato laboral', 'salario'],
      response: "En derecho laboral, protegemos sus derechos como trabajador o empleador. Manejamos casos de despidos injustificados, contratos laborales y conflictos salariales. Contáctenos para una evaluación gratuita de su caso."
    },
    familia: {
      keywords: ['familia', 'divorcio', 'custodia', 'pensión', 'matrimonio'],
      response: "En derecho de familia manejamos casos de divorcio, custodia de menores, pensiones alimenticias y más. Estos casos requieren sensibilidad y experiencia. Ofrecemos consultas confidenciales para evaluar su situación."
    }
  };
  
  const generateResponse = (message) => {
    const messageLower = message.toLowerCase();
    
    // Check for specific legal areas
    for (const [area, data] of Object.entries(legalResponses)) {
      if (data.keywords.some(keyword => messageLower.includes(keyword))) {
        return data.response;
      }
    }
    
    // Check for common questions
    if (messageLower.includes('precio') || messageLower.includes('costo')) {
      return "Nuestras tarifas varían según el tipo y complejidad del caso. Ofrecemos una primera consulta gratuita para evaluar su situación y proporcionarle un presupuesto transparente. Contáctenos para más información.";
    }
    
    if (messageLower.includes('horario') || messageLower.includes('disponible')) {
      return "Atendemos de lunes a viernes de 8:00 a 18:00. Las consultas se realizan previa cita. También ofrecemos consultas virtuales para su comodidad. ¿Desea agendar una cita?";
    }
    
    if (messageLower.includes('contacto') || messageLower.includes('teléfono')) {
      return "Puede contactarnos por WhatsApp al +593 999-999-999 o por email a consultas@legalplatform.com. También puede agendar una cita directamente desde nuestra plataforma.";
    }
    
    // Default response
    return "Soy el asistente legal virtual. Puedo ayudarle con información sobre nuestros servicios en derecho penal, civil, tránsito, laboral y familia. ¿En qué área legal necesita asistencia?";
  };
  
  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;
    
    const userMessage = {
      id: Date.now(),
      text: inputMessage,
      sender: 'user',
      timestamp: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setLoading(true);
    
    try {
      // Simulate AI processing time
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));
      
      const botResponse = {
        id: Date.now() + 1,
        text: generateResponse(inputMessage),
        sender: 'bot',
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, botResponse]);
      
      // Save conversation to localStorage
      const conversations = JSON.parse(localStorage.getItem('chatConversations') || '[]');
      conversations.push({ user: userMessage, bot: botResponse });
      localStorage.setItem('chatConversations', JSON.stringify(conversations));
      
    } catch (error) {
      console.error('Error generating response:', error);
      toast.error('Error al procesar su consulta');
    } finally {
      setLoading(false);
    }
  };
  
  const toggleChat = () => {
    setExpanded(!expanded);
    
    // Add welcome message on first open
    if (!expanded && messages.length === 0) {
      setMessages([
        {
          id: Date.now(),
          text: "¡Hola! Soy su asistente legal virtual. ¿En qué puedo ayudarle hoy?",
          sender: 'bot',
          timestamp: new Date().toISOString()
        }
      ]);
    }
  };
  
  return (
    <>
      {/* Chat Window */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-20 right-4 z-50 w-96 max-w-[90vw]"
          >
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200">
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                    <FaRobot className="text-xl" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Asistente Legal</h3>
                    <p className="text-xs text-blue-100">En línea</p>
                  </div>
                </div>
                <button
                  onClick={toggleChat}
                  className="text-white/80 hover:text-white transition-colors"
                >
                  <FaTimes className="text-xl" />
                </button>
              </div>
              
              {/* Messages */}
              <div className="h-96 overflow-y-auto p-4 bg-gray-50">
                {messages.map(msg => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex mb-4 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`flex items-start gap-2 max-w-[80%] ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                        msg.sender === 'user' ? 'bg-blue-600' : 'bg-gray-600'
                      }`}>
                        {msg.sender === 'user' ? <FaUser className="text-white text-sm" /> : <FaRobot className="text-white text-sm" />}
                      </div>
                      <div className={`px-4 py-2 rounded-2xl ${
                        msg.sender === 'user' 
                          ? 'bg-blue-600 text-white' 
                          : 'bg-white text-gray-800 border border-gray-200'
                      }`}>
                        <p className="text-sm">{msg.text}</p>
                        <p className={`text-xs mt-1 ${msg.sender === 'user' ? 'text-blue-100' : 'text-gray-500'}`}>
                          {new Date(msg.timestamp).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
                {loading && (
                  <div className="flex justify-start mb-4">
                    <div className="bg-white text-gray-600 px-4 py-2 rounded-2xl border border-gray-200">
                      <div className="flex items-center gap-2">
                        <FaSpinner className="animate-spin" />
                        <span className="text-sm">Escribiendo...</span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
              
              {/* Input */}
              <div className="p-4 bg-white border-t border-gray-200">
                <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="flex gap-2">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Escriba su consulta legal..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:border-blue-500 text-sm"
                    disabled={loading}
                  />
                  <button
                    type="submit"
                    disabled={loading || !inputMessage.trim()}
                    className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FaPaperPlane className="text-sm" />
                  </button>
                </form>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Chat Button */}
      <motion.button
        onClick={toggleChat}
        className="fixed bottom-4 right-4 z-40 bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-shadow"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <motion.div
          animate={{ rotate: expanded ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          {expanded ? <FaTimes className="text-2xl" /> : <FaRobot className="text-2xl" />}
        </motion.div>
        {!expanded && (
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
        )}
      </motion.button>
    </>
  );
};

export default IntelligentChatbot;
