import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

// Configuración de Supabase (Reemplaza con tus credenciales reales)
const SUPABASE_URL = "TU_SUPABASE_URL";
const SUPABASE_ANON_KEY = "TU_SUPABASE_ANON_KEY";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default function Principal() {
  const [servicios, setServicios] = useState([]);
  const [contenido, setContenido] = useState({
    titulo: "Consultorio Psicológico Cristina Real",
    descripcion: "Un espacio seguro y confidencial para tu bienestar emocional. Agenda tu cita de manera rápida y personalizada.",
    imagen_url: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&q=80&w=800"
  });
  const [dbStatus, setDbStatus] = useState('conectando...');
  
  // Estado del formulario
  const [formData, setFormData] = useState({
    cedula: '',
    nombre: '',
    telefono: '',
    servicio_id: '',
    fecha: '',
    hora: ''
  });

  // Cargar servicios, contenido dinámico y verificar conexión
  useEffect(() => {
    async function initPage() {
      try {
        // 1. Verificar servicios activos
        const { data: servs, error: errServs } = await supabase
          .from('servicios')
          .select('*')
          .eq('activo', true);
        
        // 2. Cargar contenido editable
        const { data: info, error: errInfo } = await supabase
          .from('contenido_web')
          .select('*');

        if (errServs || errInfo) throw new Error();

        if (servs) setServicios(servs);
        
        if (info && info.length > 0) {
          const contenidoActualizado = {};
          info.forEach(item => {
            contenidoActualizado[item.clave] = item.valor;
          });
          setContenido(prev => ({ ...prev, ...contenidoActualizado }));
        }

        setDbStatus('conectado');
      } catch (e) {
        setDbStatus('error');
      }
    }
    initPage();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const generarCodigoUnico = () => {
    return 'CR-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const codigo = generarCodigoUnico();
    const fechaHora = `${formData.fecha}T${formData.hora}:00`;

    // Guardar en Supabase
    const { error } = await supabase.from('citas').insert([{
      codigo_unico: codigo,
      cedula: formData.cedula,
      nombre: formData.nombre,
      telefono: formData.telefono,
      servicio_id: parseInt(formData.servicio_id),
      fecha_hora: fechaHora,
      estado: 'pendiente'
    }]);

    if (error) {
      alert('Error de conexión con la base de datos al agendar.');
      return;
    }

    const servicioSeleccionado = servicios.find(s => s.id === parseInt(formData.servicio_id));

    // Enviar los datos recopilados al WhatsApp de la Psicóloga (0939104474)
    const mensaje = `*NUEVA CITA AGENDADA* 🗓️\n\n` +
      `• *Código:* ${codigo}\n` +
      `• *Paciente:* ${formData.nombre}\n` +
      `• *Cédula:* ${formData.cedula}\n` +
      `• *Teléfono:* ${formData.telefono}\n` +
      `• *Servicio:* ${servicioSeleccionado ? servicioSeleccionado.nombre : 'Por definir'}\n` +
      `• *Fecha/Hora:* ${formData.fecha} a las${formData.hora}\n\n` +
      `⚠️ *Nota:* He leído la instrucción de realizar el abono de $10 a la cuenta 2210801678 Pichincha Ahorros y adjunto mi comprobante de pago aquí.`;

    const whatsappUrl = `https://wa.me/593939104474?text=${encodeURIComponent(mensaje)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col justify-between text-slate-800">
      
      {/* Indicador Flotante de Conexión */}
      <div className="fixed bottom-4 right-4 bg-white shadow-2xl rounded-full px-4 py-2 flex items-center space-x-2 text-xs border border-slate-100 z-50">
        <span className={`w-3 h-3 rounded-full ${dbStatus === 'conectado' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500 animate-ping'}`}></span>
        <span className="font-semibold text-slate-600">Base de datos: {dbStatus}</span>
      </div>

      {/* Hero Header */}
      <header className="bg-white border-b border-slate-100 py-6 px-4 shadow-sm">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <h1 className="text-2xl md:text-3xl font-extrabold text-sky-800 tracking-tight">
              {contenido.titulo}
            </h1>
            <p className="text-sm font-medium text-sky-500 uppercase tracking-widest mt-1">Consultorio Psicológico</p>
          </div>
          <div className="flex gap-3">
            <a href="https://wa.me/593939104474?text=Hola%20Psicóloga%20Cristina,%20deseo%20más%20información%20sobre%20las%20consultas" target="_blank" rel="noreferrer" className="bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-emerald-600 transition">
              WhatsApp Directo
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start w-full">
        
        {/* Info & Imagen Editorial */}
        <div className="lg:col-span-5 space-y-6">
          <img 
            src={contenido.imagen_url} 
            alt="Psicóloga Cristina Real" 
            className="w-full h-80 object-cover rounded-2xl shadow-lg border-4 border-white"
          />
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-sky-900">Sobre el Consultorio</h3>
            <p className="text-slate-600 leading-relaxed">
              {contenido.descripcion}
            </p>
          </div>
        </div>

        {/* Formulario de Agendamiento */}
        <div className="lg:col-span-7 bg-white rounded-3xl shadow-xl p-8 border border-slate-100">
          <h2 className="text-2xl font-bold text-sky-950 mb-2">Agendar una Cita</h2>
          <p className="text-slate-500 text-sm mb-6">Completa tus datos para pre-agendar. Serás redirigido a WhatsApp para confirmar.</p>

          {/* Banner de Abono de Seguridad */}
          <div className="bg-sky-50 border-l-4 border-sky-400 p-4 rounded-xl mb-6 text-sm text-sky-950">
            <div className="flex gap-2 font-bold mb-1 items-center">
              <span>📌</span>
              <span>Requisito de Confirmación</span>
            </div>
            Para asegurar tu turno, es requerido realizar un abono de **$10** de manera anticipada a la siguiente cuenta:<br />
            <div className="mt-2 font-mono bg-white p-2 rounded border border-sky-100 inline-block">
              <strong>Banco Pichincha - Ahorros: 2210801678</strong>
            </div>
            <p className="mt-2 text-xs text-sky-800">Deberás adjuntar el comprobante tras presionar el botón de abajo.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Nombre Completo</label>
                <input type="text" name="nombre" required onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Cédula de Identidad</label>
                <input type="text" name="cedula" required onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Teléfono Móvil</label>
                <input type="tel" name="telefono" placeholder="Ej: 0999999999" required onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Servicio Requerido</label>
                <select name="servicio_id" required onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-400 focus:outline-none">
                  <option value="">Selecciona...</option>
                  {servicios.map(s => (
                    <option key={s.id} value={s.id}>{s.nombre} - ${s.costo} ({s.duracion_minutos} min)</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Fecha</label>
                <input type="date" name="fecha" required onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Hora</label>
                <input type="time" name="hora" required onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-400 focus:outline-none" />
              </div>
            </div>

            <button type="submit" className="w-full bg-sky-500 text-white font-extrabold py-4 px-6 rounded-xl shadow-lg shadow-sky-200 hover:bg-sky-600 hover:shadow-none transition duration-300 mt-4">
              Agendar Cita y Enviar Comprobante
            </button>
          </form>
        </div>
      </main>

      {/* Footer / Enlaces Redes Sociales */}
      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <h4 className="text-white font-bold text-lg">Dra. Cristina Real</h4>
            <p className="text-sm text-slate-500">Psicóloga Clínica - Especialista en Salud Mental</p>
          </div>
          
          <div className="flex gap-6 text-sm font-semibold">
            <a href="https://instagram.com/tu_usuario" target="_blank" rel="noreferrer" className="hover:text-pink-400 transition">Instagram</a>
            <a href="https://facebook.com/tu_usuario" target="_blank" rel="noreferrer" className="hover:text-blue-400 transition">Facebook</a>
            <a href="https://wa.me/593939104474?text=Hola%20Psicóloga%20Cristina" target="_blank" rel="noreferrer" className="hover:text-emerald-400 transition">WhatsApp</a>
          </div>
        </div>
      </footer>
    </div>
  );
}