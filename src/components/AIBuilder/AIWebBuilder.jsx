import React, { useState, useRef, useEffect } from 'react';
import {
  FaMagic, FaCode, FaDesktop, FaMobile, FaTabletAlt,
  FaSave, FaDownload, FaEye, FaUndo, FaRedo,
  FaPalette, FaFont, FaImage, FaLayerGroup, FaCopy
} from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8787/api';

const AIWebBuilder = () => {
  const [prompt, setPrompt] = useState('');
  const [generatedHTML, setGeneratedHTML] = useState('');
  const [generatedCSS, setGeneratedCSS] = useState('');
  const [activeTab, setActiveTab] = useState('design');
  const [viewport, setViewport] = useState('desktop');
  const [loading, setLoading] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const iframeRef = useRef(null);

  const [designSettings, setDesignSettings] = useState({
    primaryColor: '#3B82F6',
    secondaryColor: '#10B981',
    fontFamily: 'Inter',
    fontSize: '16px',
    borderRadius: '8px',
    spacing: 'normal'
  });

  const defaultTemplates = [
    {
      id: 1,
      name: 'Landing Page Moderna',
      description: 'Página de aterrizaje con hero, características y CTA',
      prompt: 'Crear una landing page moderna con sección hero, características del producto, testimonios y llamada a la acción'
    },
    {
      id: 2,
      name: 'Portfolio Profesional',
      description: 'Portfolio con proyectos y sobre mí',
      prompt: 'Diseñar un portfolio profesional con sección de proyectos, sobre mí, habilidades y contacto'
    },
    {
      id: 3,
      name: 'Blog Minimalista',
      description: 'Blog con diseño limpio y moderno',
      prompt: 'Crear un blog minimalista con lista de artículos, sidebar y diseño responsive'
    },
    {
      id: 4,
      name: 'E-commerce',
      description: 'Tienda online con productos y carrito',
      prompt: 'Diseñar una tienda online con grid de productos, filtros, carrito y checkout'
    },
    {
      id: 5,
      name: 'Dashboard Admin',
      description: 'Panel administrativo con estadísticas',
      prompt: 'Crear un dashboard administrativo con gráficos, tablas de datos y navegación lateral'
    }
  ];

  useEffect(() => {
    setTemplates(defaultTemplates);
    loadSavedProjects();
  }, []);

  const loadSavedProjects = async () => {
    try {
      const response = await axios.get(`${API_URL}/ai-builder/projects`);
      // Handle saved projects
    } catch (error) {
      console.error('Error loading projects:', error);
    }
  };

  const generateWebpage = async () => {
    if (!prompt.trim()) {
      toast.error('Por favor describe qué tipo de página deseas crear');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/ai-builder/generate`, {
        prompt,
        settings: designSettings,
        template: selectedTemplate
      });

      const { html, css, js } = response.data;
      
      setGeneratedHTML(html);
      setGeneratedCSS(css);
      
      updatePreview(html, css, js);
      addToHistory({ html, css, js });
      
      toast.success('Página generada exitosamente');
    } catch (error) {
      // Fallback demo generation
      const demoHTML = generateDemoHTML();
      const demoCSS = generateDemoCSS();
      
      setGeneratedHTML(demoHTML);
      setGeneratedCSS(demoCSS);
      
      updatePreview(demoHTML, demoCSS, '');
      addToHistory({ html: demoHTML, css: demoCSS, js: '' });
      
      toast.success('Página demo generada exitosamente');
    } finally {
      setLoading(false);
    }
  };

  const generateDemoHTML = () => {
    return `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Página Generada por IA</title>
</head>
<body>
    <header>
        <nav class="navbar">
            <div class="container">
                <div class="logo">AI Builder</div>
                <ul class="nav-menu">
                    <li><a href="#inicio">Inicio</a></li>
                    <li><a href="#caracteristicas">Características</a></li>
                    <li><a href="#servicios">Servicios</a></li>
                    <li><a href="#contacto">Contacto</a></li>
                </ul>
            </div>
        </nav>
    </header>

    <section class="hero">
        <div class="container">
            <h1>Bienvenido a ${prompt || 'Tu Nueva Página Web'}</h1>
            <p>Creado con inteligencia artificial para tu negocio</p>
            <button class="btn-primary">Comenzar Ahora</button>
        </div>
    </section>

    <section class="features">
        <div class="container">
            <h2>Características Principales</h2>
            <div class="feature-grid">
                <div class="feature-card">
                    <div class="icon">🚀</div>
                    <h3>Rápido</h3>
                    <p>Rendimiento optimizado para una experiencia fluida</p>
                </div>
                <div class="feature-card">
                    <div class="icon">🎨</div>
                    <h3>Moderno</h3>
                    <p>Diseño contemporáneo y atractivo</p>
                </div>
                <div class="feature-card">
                    <div class="icon">📱</div>
                    <h3>Responsive</h3>
                    <p>Se adapta a cualquier dispositivo</p>
                </div>
            </div>
        </div>
    </section>

    <footer>
        <div class="container">
            <p>&copy; 2024 AI Builder. Todos los derechos reservados.</p>
        </div>
    </footer>
</body>
</html>`;
  };

  const generateDemoCSS = () => {
    return `* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: ${designSettings.fontFamily}, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    font-size: ${designSettings.fontSize};
    line-height: 1.6;
    color: #333;
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 20px;
}

.navbar {
    background: ${designSettings.primaryColor};
    padding: 1rem 0;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.navbar .container {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.logo {
    font-size: 1.5rem;
    font-weight: bold;
    color: white;
}

.nav-menu {
    display: flex;
    list-style: none;
    gap: 2rem;
}

.nav-menu a {
    color: white;
    text-decoration: none;
    transition: opacity 0.3s;
}

.nav-menu a:hover {
    opacity: 0.8;
}

.hero {
    background: linear-gradient(135deg, ${designSettings.primaryColor}, ${designSettings.secondaryColor});
    color: white;
    padding: 100px 0;
    text-align: center;
}

.hero h1 {
    font-size: 3rem;
    margin-bottom: 1rem;
}

.hero p {
    font-size: 1.2rem;
    margin-bottom: 2rem;
}

.btn-primary {
    background: white;
    color: ${designSettings.primaryColor};
    border: none;
    padding: 12px 30px;
    font-size: 1rem;
    border-radius: ${designSettings.borderRadius};
    cursor: pointer;
    transition: transform 0.3s;
}

.btn-primary:hover {
    transform: translateY(-2px);
}

.features {
    padding: 80px 0;
    background: #f8f9fa;
}

.features h2 {
    text-align: center;
    font-size: 2.5rem;
    margin-bottom: 3rem;
    color: ${designSettings.primaryColor};
}

.feature-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 2rem;
}

.feature-card {
    background: white;
    padding: 2rem;
    border-radius: ${designSettings.borderRadius};
    box-shadow: 0 5px 15px rgba(0,0,0,0.1);
    text-align: center;
    transition: transform 0.3s;
}

.feature-card:hover {
    transform: translateY(-5px);
}

.feature-card .icon {
    font-size: 3rem;
    margin-bottom: 1rem;
}

.feature-card h3 {
    font-size: 1.5rem;
    margin-bottom: 1rem;
    color: ${designSettings.primaryColor};
}

footer {
    background: #333;
    color: white;
    text-align: center;
    padding: 2rem 0;
}

@media (max-width: 768px) {
    .hero h1 {
        font-size: 2rem;
    }
    
    .nav-menu {
        flex-direction: column;
        gap: 1rem;
    }
    
    .feature-grid {
        grid-template-columns: 1fr;
    }
}`;
  };

  const updatePreview = (html, css, js = '') => {
    if (!iframeRef.current) return;

    const fullHTML = html.includes('<!DOCTYPE') ? html : `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>${css}</style>
</head>
<body>
    ${html}
    <script>${js}</script>
</body>
</html>`;

    const blob = new Blob([fullHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    iframeRef.current.src = url;
  };

  const addToHistory = (state) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(state);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const undo = () => {
    if (historyIndex > 0) {
      const prevState = history[historyIndex - 1];
      setGeneratedHTML(prevState.html);
      setGeneratedCSS(prevState.css);
      updatePreview(prevState.html, prevState.css, prevState.js);
      setHistoryIndex(historyIndex - 1);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const nextState = history[historyIndex + 1];
      setGeneratedHTML(nextState.html);
      setGeneratedCSS(nextState.css);
      updatePreview(nextState.html, nextState.css, nextState.js);
      setHistoryIndex(historyIndex + 1);
    }
  };

  const saveProject = async () => {
    const projectName = prompt('Nombre del proyecto:');
    if (!projectName) return;

    try {
      await axios.post(`${API_URL}/ai-builder/save`, {
        name: projectName,
        html: generatedHTML,
        css: generatedCSS,
        settings: designSettings
      });
      toast.success('Proyecto guardado exitosamente');
    } catch (error) {
      toast.error('Error al guardar el proyecto');
    }
  };

  const exportCode = () => {
    const zip = new Blob([
      `index.html:\n${generatedHTML}\n\nstyles.css:\n${generatedCSS}`
    ], { type: 'text/plain' });
    
    const url = URL.createObjectURL(zip);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'website.txt';
    a.click();
    
    toast.success('Código exportado');
  };

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    toast.success('Código copiado al portapapeles');
  };

  const getViewportClass = () => {
    switch(viewport) {
      case 'mobile': return 'w-[375px]';
      case 'tablet': return 'w-[768px]';
      default: return 'w-full';
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow-md p-4 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <FaMagic className="text-2xl text-purple-600" />
          <h1 className="text-xl font-bold">Constructor Web con IA</h1>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={undo}
            disabled={historyIndex <= 0}
            className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
            title="Deshacer"
          >
            <FaUndo />
          </button>
          <button
            onClick={redo}
            disabled={historyIndex >= history.length - 1}
            className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
            title="Rehacer"
          >
            <FaRedo />
          </button>
          
          <div className="flex bg-gray-100 rounded-lg p-1 ml-4">
            <button
              onClick={() => setViewport('mobile')}
              className={`p-2 rounded ${viewport === 'mobile' ? 'bg-white shadow' : ''}`}
              title="Vista móvil"
            >
              <FaMobile />
            </button>
            <button
              onClick={() => setViewport('tablet')}
              className={`p-2 rounded ${viewport === 'tablet' ? 'bg-white shadow' : ''}`}
              title="Vista tablet"
            >
              <FaTabletAlt />
            </button>
            <button
              onClick={() => setViewport('desktop')}
              className={`p-2 rounded ${viewport === 'desktop' ? 'bg-white shadow' : ''}`}
              title="Vista desktop"
            >
              <FaDesktop />
            </button>
          </div>
          
          <button
            onClick={saveProject}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
          >
            <FaSave className="mr-2" /> Guardar
          </button>
          <button
            onClick={exportCode}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center"
          >
            <FaDownload className="mr-2" /> Exportar
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-96 bg-white shadow-lg flex flex-col">
          {/* Tabs */}
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('design')}
              className={`flex-1 py-3 px-4 font-medium ${
                activeTab === 'design' ? 'border-b-2 border-blue-600 text-blue-600' : ''
              }`}
            >
              <FaPalette className="inline mr-2" /> Diseño
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className={`flex-1 py-3 px-4 font-medium ${
                activeTab === 'code' ? 'border-b-2 border-blue-600 text-blue-600' : ''
              }`}
            >
              <FaCode className="inline mr-2" /> Código
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === 'design' ? (
              <div className="space-y-6">
                {/* AI Prompt */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Describe tu página web
                  </label>
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:border-blue-500"
                    rows="4"
                    placeholder="Ej: Crear una landing page moderna para una agencia de marketing digital con sección hero, servicios, testimonios y formulario de contacto..."
                  />
                  <button
                    onClick={generateWebpage}
                    disabled={loading}
                    className="mt-3 w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center"
                  >
                    {loading ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    ) : (
                      <>
                        <FaMagic className="mr-2" /> Generar con IA
                      </>
                    )}
                  </button>
                </div>

                {/* Templates */}
                <div>
                  <h3 className="font-semibold mb-3">Plantillas Rápidas</h3>
                  <div className="space-y-2">
                    {templates.map(template => (
                      <button
                        key={template.id}
                        onClick={() => {
                          setSelectedTemplate(template);
                          setPrompt(template.prompt);
                        }}
                        className={`w-full text-left p-3 border rounded-lg hover:bg-gray-50 ${
                          selectedTemplate?.id === template.id ? 'border-blue-500 bg-blue-50' : ''
                        }`}
                      >
                        <div className="font-medium">{template.name}</div>
                        <div className="text-sm text-gray-600">{template.description}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Design Settings */}
                <div>
                  <h3 className="font-semibold mb-3">Configuración de Diseño</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm mb-2">Color Primario</label>
                      <input
                        type="color"
                        value={designSettings.primaryColor}
                        onChange={(e) => setDesignSettings({
                          ...designSettings,
                          primaryColor: e.target.value
                        })}
                        className="w-full h-10 rounded cursor-pointer"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm mb-2">Color Secundario</label>
                      <input
                        type="color"
                        value={designSettings.secondaryColor}
                        onChange={(e) => setDesignSettings({
                          ...designSettings,
                          secondaryColor: e.target.value
                        })}
                        className="w-full h-10 rounded cursor-pointer"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm mb-2">Fuente</label>
                      <select
                        value={designSettings.fontFamily}
                        onChange={(e) => setDesignSettings({
                          ...designSettings,
                          fontFamily: e.target.value
                        })}
                        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
                      >
                        <option value="Inter">Inter</option>
                        <option value="Roboto">Roboto</option>
                        <option value="Open Sans">Open Sans</option>
                        <option value="Poppins">Poppins</option>
                        <option value="Montserrat">Montserrat</option>
                        <option value="Playfair Display">Playfair Display</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm mb-2">Tamaño Base</label>
                      <select
                        value={designSettings.fontSize}
                        onChange={(e) => setDesignSettings({
                          ...designSettings,
                          fontSize: e.target.value
                        })}
                        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
                      >
                        <option value="14px">Pequeño (14px)</option>
                        <option value="16px">Normal (16px)</option>
                        <option value="18px">Grande (18px)</option>
                        <option value="20px">Extra Grande (20px)</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm mb-2">Bordes</label>
                      <select
                        value={designSettings.borderRadius}
                        onChange={(e) => setDesignSettings({
                          ...designSettings,
                          borderRadius: e.target.value
                        })}
                        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
                      >
                        <option value="0">Sin bordes</option>
                        <option value="4px">Suaves (4px)</option>
                        <option value="8px">Normal (8px)</option>
                        <option value="16px">Redondeados (16px)</option>
                        <option value="9999px">Circular</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* HTML Code */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="font-medium">HTML</label>
                    <button
                      onClick={() => copyCode(generatedHTML)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <FaCopy />
                    </button>
                  </div>
                  <textarea
                    value={generatedHTML}
                    onChange={(e) => {
                      setGeneratedHTML(e.target.value);
                      updatePreview(e.target.value, generatedCSS);
                    }}
                    className="w-full px-3 py-2 border rounded-lg font-mono text-sm"
                    rows="15"
                  />
                </div>
                
                {/* CSS Code */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="font-medium">CSS</label>
                    <button
                      onClick={() => copyCode(generatedCSS)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <FaCopy />
                    </button>
                  </div>
                  <textarea
                    value={generatedCSS}
                    onChange={(e) => {
                      setGeneratedCSS(e.target.value);
                      updatePreview(generatedHTML, e.target.value);
                    }}
                    className="w-full px-3 py-2 border rounded-lg font-mono text-sm"
                    rows="15"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Preview */}
        <div className="flex-1 bg-gray-200 p-6 overflow-auto">
          <div className={`mx-auto bg-white shadow-xl ${getViewportClass()} transition-all duration-300`}>
            <iframe
              ref={iframeRef}
              className="w-full h-full border-0"
              style={{ minHeight: '600px' }}
              title="Preview"
              sandbox="allow-scripts"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIWebBuilder;
