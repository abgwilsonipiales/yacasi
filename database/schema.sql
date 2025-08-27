-- Sistema Completo de Base de Datos
CREATE DATABASE IF NOT EXISTS wil2_system;
USE wil2_system;

-- Tabla Usuarios
CREATE TABLE usuarios (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  apellido VARCHAR(100),
  telefono VARCHAR(20),
  direccion TEXT,
  role ENUM('admin', 'cliente', 'afiliado', 'vendedor') DEFAULT 'cliente',
  avatar VARCHAR(500),
  activo BOOLEAN DEFAULT TRUE,
  email_verificado BOOLEAN DEFAULT FALSE,
  token_verificacion VARCHAR(255),
  token_recuperacion VARCHAR(255),
  credits INT DEFAULT 3,
  saldo DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  ultima_sesion TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role)
);

-- Tabla Productos
CREATE TABLE productos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  descripcion TEXT,
  descripcion_corta VARCHAR(500),
  precio DECIMAL(10,2) NOT NULL,
  precio_oferta DECIMAL(10,2),
  tipo ENUM('fisico', 'digital', 'servicio', 'curso') NOT NULL,
  categoria_id INT,
  stock INT DEFAULT 0,
  sku VARCHAR(100),
  imagenes JSON,
  caracteristicas JSON,
  estado ENUM('activo', 'inactivo', 'agotado') DEFAULT 'activo',
  destacado BOOLEAN DEFAULT FALSE,
  ventas INT DEFAULT 0,
  rating DECIMAL(3,2) DEFAULT 0,
  views INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_slug (slug),
  INDEX idx_tipo (tipo),
  INDEX idx_estado (estado)
);

-- Tabla Categorías
CREATE TABLE categorias (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  descripcion TEXT,
  imagen VARCHAR(500),
  parent_id INT,
  orden INT DEFAULT 0,
  activa BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (parent_id) REFERENCES categorias(id) ON DELETE SET NULL
);

-- Tabla Pedidos
CREATE TABLE pedidos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  usuario_id INT NOT NULL,
  numero_pedido VARCHAR(50) UNIQUE NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  impuestos DECIMAL(10,2) DEFAULT 0,
  envio DECIMAL(10,2) DEFAULT 0,
  descuento DECIMAL(10,2) DEFAULT 0,
  total DECIMAL(10,2) NOT NULL,
  estado ENUM('pendiente', 'procesando', 'completado', 'cancelado', 'reembolsado') DEFAULT 'pendiente',
  metodo_pago VARCHAR(50),
  referencia_pago VARCHAR(255),
  notas TEXT,
  direccion_envio JSON,
  fecha_envio TIMESTAMP NULL,
  fecha_entrega TIMESTAMP NULL,
  tracking_number VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  INDEX idx_numero (numero_pedido),
  INDEX idx_usuario (usuario_id),
  INDEX idx_estado (estado)
);

-- Tabla Detalles de Pedido
CREATE TABLE pedido_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  pedido_id INT NOT NULL,
  producto_id INT NOT NULL,
  cantidad INT NOT NULL,
  precio DECIMAL(10,2) NOT NULL,
  descuento DECIMAL(10,2) DEFAULT 0,
  subtotal DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
  FOREIGN KEY (producto_id) REFERENCES productos(id)
);

-- Tabla Carrito
CREATE TABLE carrito (
  id INT PRIMARY KEY AUTO_INCREMENT,
  usuario_id INT NOT NULL,
  producto_id INT NOT NULL,
  cantidad INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_product (usuario_id, producto_id)
);

-- Tabla Blog
CREATE TABLE blog_posts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  titulo VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  contenido LONGTEXT NOT NULL,
  extracto TEXT,
  autor_id INT NOT NULL,
  categoria_id INT,
  imagen_destacada VARCHAR(500),
  tags JSON,
  estado ENUM('borrador', 'publicado', 'archivado') DEFAULT 'borrador',
  vistas INT DEFAULT 0,
  likes INT DEFAULT 0,
  fecha_publicacion TIMESTAMP NULL,
  seo_title VARCHAR(255),
  seo_description TEXT,
  seo_keywords TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (autor_id) REFERENCES usuarios(id),
  FOREIGN KEY (categoria_id) REFERENCES categorias(id),
  INDEX idx_slug (slug),
  INDEX idx_estado (estado)
);

-- Tabla Comentarios
CREATE TABLE comentarios (
  id INT PRIMARY KEY AUTO_INCREMENT,
  post_id INT NOT NULL,
  usuario_id INT NOT NULL,
  comentario TEXT NOT NULL,
  aprobado BOOLEAN DEFAULT FALSE,
  parent_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (post_id) REFERENCES blog_posts(id) ON DELETE CASCADE,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  FOREIGN KEY (parent_id) REFERENCES comentarios(id) ON DELETE CASCADE
);

-- Tabla Newsletter
CREATE TABLE newsletter_suscriptores (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  nombre VARCHAR(100),
  activo BOOLEAN DEFAULT TRUE,
  token VARCHAR(255),
  fecha_confirmacion TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email)
);

-- Tabla Campañas Email
CREATE TABLE campanas_email (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(255) NOT NULL,
  asunto VARCHAR(255) NOT NULL,
  contenido_html LONGTEXT,
  contenido_texto TEXT,
  enviados INT DEFAULT 0,
  abiertos INT DEFAULT 0,
  clicks INT DEFAULT 0,
  estado ENUM('borrador', 'enviando', 'enviado', 'pausado') DEFAULT 'borrador',
  fecha_envio TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla Cursos
CREATE TABLE cursos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  titulo VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  descripcion TEXT,
  instructor_id INT NOT NULL,
  precio DECIMAL(10,2) NOT NULL,
  precio_oferta DECIMAL(10,2),
  duracion_horas INT,
  nivel ENUM('principiante', 'intermedio', 'avanzado') DEFAULT 'principiante',
  imagen VARCHAR(500),
  video_intro VARCHAR(500),
  requisitos TEXT,
  aprendizaje JSON,
  estado ENUM('borrador', 'publicado', 'archivado') DEFAULT 'borrador',
  estudiantes INT DEFAULT 0,
  rating DECIMAL(3,2) DEFAULT 0,
  certificado BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (instructor_id) REFERENCES usuarios(id),
  INDEX idx_slug (slug)
);

-- Tabla Lecciones
CREATE TABLE lecciones (
  id INT PRIMARY KEY AUTO_INCREMENT,
  curso_id INT NOT NULL,
  titulo VARCHAR(255) NOT NULL,
  contenido TEXT,
  video_url VARCHAR(500),
  duracion_minutos INT,
  orden INT DEFAULT 0,
  gratis BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (curso_id) REFERENCES cursos(id) ON DELETE CASCADE
);

-- Tabla Inscripciones
CREATE TABLE inscripciones (
  id INT PRIMARY KEY AUTO_INCREMENT,
  usuario_id INT NOT NULL,
  curso_id INT NOT NULL,
  progreso DECIMAL(5,2) DEFAULT 0,
  fecha_inicio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_fin TIMESTAMP NULL,
  certificado_emitido BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  FOREIGN KEY (curso_id) REFERENCES cursos(id),
  UNIQUE KEY unique_user_course (usuario_id, curso_id)
);

-- Tabla Sistema de Afiliados
CREATE TABLE afiliados (
  id INT PRIMARY KEY AUTO_INCREMENT,
  usuario_id INT NOT NULL UNIQUE,
  codigo_afiliado VARCHAR(50) UNIQUE NOT NULL,
  comision_porcentaje DECIMAL(5,2) DEFAULT 10,
  saldo_disponible DECIMAL(10,2) DEFAULT 0,
  saldo_pendiente DECIMAL(10,2) DEFAULT 0,
  total_ganado DECIMAL(10,2) DEFAULT 0,
  clicks INT DEFAULT 0,
  conversiones INT DEFAULT 0,
  estado ENUM('activo', 'inactivo', 'suspendido') DEFAULT 'activo',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  INDEX idx_codigo (codigo_afiliado)
);

-- Tabla Comisiones
CREATE TABLE comisiones (
  id INT PRIMARY KEY AUTO_INCREMENT,
  afiliado_id INT NOT NULL,
  pedido_id INT NOT NULL,
  monto DECIMAL(10,2) NOT NULL,
  porcentaje DECIMAL(5,2) NOT NULL,
  estado ENUM('pendiente', 'aprobada', 'pagada', 'cancelada') DEFAULT 'pendiente',
  fecha_aprobacion TIMESTAMP NULL,
  fecha_pago TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (afiliado_id) REFERENCES afiliados(id),
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id)
);

-- Tabla Servicios Legales
CREATE TABLE servicios_legales (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(255) NOT NULL,
  descripcion TEXT,
  precio DECIMAL(10,2),
  duracion_minutos INT,
  categoria VARCHAR(100),
  disponible BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla Citas
CREATE TABLE citas (
  id INT PRIMARY KEY AUTO_INCREMENT,
  usuario_id INT NOT NULL,
  servicio_id INT,
  fecha_hora TIMESTAMP NOT NULL,
  duracion_minutos INT DEFAULT 60,
  estado ENUM('pendiente', 'confirmada', 'completada', 'cancelada') DEFAULT 'pendiente',
  notas TEXT,
  link_reunion VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  FOREIGN KEY (servicio_id) REFERENCES servicios_legales(id),
  INDEX idx_fecha (fecha_hora),
  INDEX idx_estado (estado)
);

-- Tabla Testimonios
CREATE TABLE testimonios (
  id INT PRIMARY KEY AUTO_INCREMENT,
  usuario_id INT NOT NULL,
  testimonio TEXT NOT NULL,
  rating INT CHECK (rating >= 1 AND rating <= 5),
  aprobado BOOLEAN DEFAULT FALSE,
  destacado BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- Tabla FAQ
CREATE TABLE faq (
  id INT PRIMARY KEY AUTO_INCREMENT,
  pregunta TEXT NOT NULL,
  respuesta TEXT NOT NULL,
  categoria VARCHAR(100),
  orden INT DEFAULT 0,
  activo BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla Configuración
CREATE TABLE configuracion (
  clave VARCHAR(100) PRIMARY KEY,
  valor TEXT,
  tipo VARCHAR(50),
  descripcion TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla Notificaciones
CREATE TABLE notificaciones (
  id INT PRIMARY KEY AUTO_INCREMENT,
  usuario_id INT NOT NULL,
  tipo VARCHAR(50) NOT NULL,
  titulo VARCHAR(255) NOT NULL,
  mensaje TEXT,
  leida BOOLEAN DEFAULT FALSE,
  data JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  INDEX idx_usuario_leida (usuario_id, leida)
);

-- Tabla Logs de Sistema
CREATE TABLE logs_sistema (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nivel ENUM('info', 'warning', 'error', 'critical') DEFAULT 'info',
  mensaje TEXT NOT NULL,
  contexto JSON,
  usuario_id INT,
  ip VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_nivel (nivel),
  INDEX idx_created (created_at)
);

-- Insertar datos iniciales
INSERT INTO configuracion (clave, valor, tipo, descripcion) VALUES
('nombre_sitio', 'Sistema Profesional Wil2', 'texto', 'Nombre del sitio web'),
('email_contacto', 'contacto@wil2system.com', 'email', 'Email de contacto principal'),
('telefono_contacto', '+593988352269', 'texto', 'Teléfono de contacto'),
('direccion', 'Ecuador', 'texto', 'Dirección física'),
('moneda', 'USD', 'texto', 'Moneda del sistema'),
('impuesto_porcentaje', '12', 'numero', 'Porcentaje de impuestos'),
('comision_afiliado_default', '10', 'numero', 'Comisión por defecto para afiliados'),
('mantenimiento_activo', 'false', 'booleano', 'Activar modo mantenimiento');

-- Usuario administrador por defecto
INSERT INTO usuarios (email, password, nombre, apellido, role, email_verificado, credits) VALUES
('admin@wil2system.com', '$2a$10$YourHashedPasswordHere', 'Admin', 'Sistema', 'admin', TRUE, 999);
