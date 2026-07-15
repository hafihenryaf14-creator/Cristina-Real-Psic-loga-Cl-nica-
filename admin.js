import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

// Configuración de Supabase (Reemplaza con tus credenciales reales)
const SUPABASE_URL = "TU_SUPABASE_URL";
const SUPABASE_ANON_KEY = "TU_SUPABASE_ANON_KEY";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default function Admin() {
  const [activeTab, setActiveTab] = useState('calendario');
  const [citas, setCitas] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [diligencias, setDiligencias] = useState([]);
  const [contenido, setContenido] = useState({});
  
  // Estados de formularios para nuevos/editados
  const [editingServicio, setEditingServicio] = useState(null);
  const [newServicio, setNewServicio] = useState({ nombre: '', costo: '', duracion_minutos: '' });
  
  const [editingDiligencia, setEditingDiligencia] = useState(null);
  const [newDiligencia, setNewDiligencia] = useState({ titulo: '', descripcion: '', fecha_hora: '' });

  const [historialPaciente, setHistorialPaciente] = useState({ id: null, historial: '' });

  // Cargar todos los datos al inicio
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const { data: c } = await supabase.from('citas').select('*, servicios(*)').order('fecha_hora', { ascending: true });
    const { data: s } = await supabase.from('servicios').select('*');
    const { data: d } = await supabase.from('diligencias').select('*').order('fecha_hora', { ascending: true });
    const { data: w } = await supabase.from('contenido_web').select('*');

    if (c) setCitas(c);
    if (s) setServicios(s);
    if (d) setDiligencias(d);
    if (w) {
      const parsed = {};
      w.forEach(item => parsed[item.clave] = item.valor);
      setContenido(parsed);
    }
  };

  // ----- CRUD SERVICIOS -----
  const handleSaveServicio = async (e) => {
    e.preventDefault();
    if (editingServicio) {
      await supabase.from('servicios').update(editingServicio).eq('id', editingServicio.id);
      setEditingServicio(null);
    } else {
      await supabase.from('servicios').insert([newServicio]);
      setNewServicio({ nombre: '', costo: '', duracion_minutos: '' });
    }
    fetchData();
  };

  const deleteServicio = async (id) => {
    if (window.confirm("¿Seguro de eliminar este servicio?")) {
      await supabase.from('servicios').delete().eq('id', id);
      fetchData();
    }
  };

  // ----- CRUD DILIGENCIAS -----
  const handleSaveDiligencia = async (e) => {
    e.preventDefault();
    if (editingDiligencia) {
      await supabase.from('diligencias').update(editingDiligencia).eq('id', editingDiligencia.id);
      setEditingDiligencia(null);
    } else {
      await supabase.from('diligencias').insert([newDiligencia]);
      setNewDiligencia({ titulo: '', descripcion: '', fecha_hora: '' });
    }
    fetchData();
  };

  const deleteDiligencia = async (id) => {
    if (window.confirm("¿Seguro de eliminar esta diligencia?")) {
      await supabase.from('diligencias').delete().eq('id', id);
      fetchData();
    }
  };

  // ----- CITAS -----
  const updateEstadoCita = async (id, estado) => {
    await supabase.from('citas').update({ estado }).eq('id', id);
    fetchData();
  };

  const deleteCita = async (id) => {
    if (window.confirm("¿Seguro que deseas borrar esta cita permanentemente?")) {
      await supabase.from('citas').delete().eq('id', id);
      fetchData();
    }
  };

  const guardarHistorialPaciente = async () => {
    await supabase.from('citas').update({ historial_paciente: historialPaciente.historial }).eq('id', historialPaciente.id);
    alert('Historial clínico actualizado exitosamente.');
    fetchData();
  };

  const enviarHistorialWhatsApp = (cita) => {
    const texto = `*INFORME CLÍNICO / INSTRUCCIONES DE PACIENTE* 🩺\n\n` +
                  `• *Paciente:* ${cita.nombre}\n` +
                  `• *Historial / Recomendaciones:* \n${cita.historial_paciente || 'No registrado aún.'}`;
    window.open(`https://wa.me/593${cita.telefono.substring(1)}?text=${encodeURIComponent(texto)}`, '_blank');
  };

  // ----- EDITAR CONTENIDO WEB -----
  const updateWebConfig = async (clave, valor) => {
    await supabase.from('contenido_web').upsert({ clave, valor, tipo: 'texto' });
    alert('Configuración guardada.');
    fetchData();
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      {/* Header Admin */}
      <header className="bg-sky-950 text-white p-6 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold">Panel de Administrador</h1>
            <p className="text-sm text-sky-200">Consultorio Psicológico Cristina Real</p>
          </div>
          <div className="flex bg-sky-900 rounded-lg p-1 border border-sky-800 flex-wrap gap-1">
            {['calendario', 'citas', 'servicios', 'diligencias', 'web'].map(tab => (
              <button 
                key={tab} 
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-md text-xs font-bold uppercase transition ${activeTab === tab ? 'bg-sky-500 text-white' : 'text-sky-300 hover:text-white'}`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Panel Content */}
      <main className="flex-1 max-w-7xl mx-auto p-6 w-full">
        
        {/* PESTAÑA 1: CALENDARIO */}
        {activeTab === 'calendario' && (
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-xl font-bold text-slate-800 mb-6">Agenda de Citas y Diligencias unificada</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Listado Chronológico de Citas */}
              <div>
                <h3 className="font-bold text-sky-800 mb-4 flex items-center gap-2">🟢 Citas Clínicas Activas</h3>
                <div className="space-y-4">
                  {citas.filter(c => c.estado !== 'cancelada').map(cita => (
                    <div key={cita.id} className="p-4 bg-sky-50 border-l-4 border-sky-500 rounded-r-xl">
                      <p className="font-bold text-slate-800">{cita.nombre}</p>
                      <p className="text-xs text-slate-500">Servicio: {cita.servicios?.nombre}</p>
                      <p className="text-xs text-slate-500 font-mono mt-1">🗓️ {new Date(cita.fecha_hora).toLocaleString('es-EC')}</p>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold mt-2 uppercase ${cita.estado === 'confirmada' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                        {cita.estado}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Listado de Diligencias Administrativas */}
              <div>
                <h3 className="font-bold text-indigo-800 mb-4 flex items-center gap-2">🟣 Diligencias Registradas</h3>
                <div className="space-y-4">
                  {diligencias.map(dil => (
                    <div key={dil.id} className="p-4 bg-indigo-50 border-l-4 border-indigo-500 rounded-r-xl">
                      <p className="font-bold text-slate-800">{dil.titulo}</p>
                      <p className="text-xs text-slate-600 mt-1">{dil.descripcion}</p>
                      <p className="text-xs text-indigo-700 font-mono mt-2">🗓️ {new Date(dil.fecha_hora).toLocaleString('es-EC')}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PESTAÑA 2: CITAS AGENDADAS (EDITAR/BORRAR/CONFIRMAR) */}
        {activeTab === 'citas' && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
            <h2 className="text-xl font-bold text-slate-800 mb-6">Gestión General de Citas</h2>
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 text-xs font-bold uppercase">
                  <th className="p-3">Código</th>
                  <th className="p-3">Paciente</th>
                  <th className="p-3">Cédula</th>
                  <th className="p-3">Fecha/Hora</th>
                  <th className="p-3">Estado</th>
                  <th className="p-3">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {citas.map(cita => (
                  <tr key={cita.id} className="hover:bg-slate-50">
                    <td className="p-3 font-mono font-bold text-sky-800">{cita.codigo_unico}</td>
                    <td className="p-3 font-medium">{cita.nombre} <br /><span className="text-xs text-slate-500">{cita.telefono}</span></td>
                    <td className="p-3 text-slate-600">{cita.cedula}</td>
                    <td className="p-3 font-mono text-xs">{new Date(cita.fecha_hora).toLocaleString('es-EC')}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase ${cita.estado === 'confirmada' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                        {cita.estado}
                      </span>
                    </td>
                    <td className="p-3 space-x-2">
                      <button onClick={() => updateEstadoCita(cita.id, 'confirmada')} className="bg-emerald-500 text-white px-2 py-1 rounded text-xs hover:bg-emerald-600 transition">Confirmar</button>
                      <button onClick={() => deleteCita(cita.id)} className="bg-rose-500 text-white px-2 py-1 rounded text-xs hover:bg-rose-600 transition">Borrar</button>
                      <button onClick={() => setHistorialPaciente({ id: cita.id, historial: cita.historial_paciente || '' })} className="bg-slate-700 text-white px-2 py-1 rounded text-xs hover:bg-slate-800 transition">Historial</button>
                      <button onClick={() => enviarHistorialWhatsApp(cita)} className="bg-sky-500 text-white px-2 py-1 rounded text-xs hover:bg-sky-600 transition">Enviar WA</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Editor de Historial Flotante/Modal de la Cita Seleccionada */}
            {historialPaciente.id && (
              <div className="mt-8 p-6 bg-slate-50 rounded-xl border border-slate-200">
                <h3 className="font-bold text-slate-800 mb-2">Editor de Historial Clínico / Indicaciones</h3>
                <textarea 
                  className="w-full p-4 border border-slate-300 rounded-lg bg-white h-32 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  value={historialPaciente.historial}
                  onChange={(e) => setHistorialPaciente({ ...historialPaciente, historial: e.target.value })}
                  placeholder="Añade anotaciones médicas, tareas para casa o indicaciones clínicas aquí..."
                />
                <div className="flex gap-2 mt-4">
                  <button onClick={guardarHistorialPaciente} className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-bold">Guardar Cambios</button>
                  <button onClick={() => setHistorialPaciente({ id: null, historial: '' })} className="bg-slate-400 text-white px-4 py-2 rounded-lg text-sm font-bold">Cancelar</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* PESTAÑA 3: SERVICIOS */}
        {activeTab === 'servicios' && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-xl font-bold text-slate-800 mb-6">Gestión de Servicios y Costos</h2>
            
            <form onSubmit={handleSaveServicio} className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <input 
                type="text" 
                placeholder="Nombre del Servicio" 
                className="p-2 border rounded bg-white text-sm focus:outline-sky-500"
                value={editingServicio ? editingServicio.nombre : newServicio.nombre}
                onChange={(e) => editingServicio ? setEditingServicio({ ...editingServicio, nombre: e.target.value }) : setNewServicio({ ...newServicio, nombre: e.target.value })}
                required
              />
              <input 
                type="number" 
                step="0.01" 
                placeholder="Costo ($)" 
                className="p-2 border rounded bg-white text-sm focus:outline-sky-500"
                value={editingServicio ? editingServicio.costo : newServicio.costo}
                onChange={(e) => editingServicio ? setEditingServicio({ ...editingServicio, costo: e.target.value }) : setNewServicio({ ...newServicio, costo: e.target.value })}
                required
              />
              <input 
                type="number" 
                placeholder="Duración (minutos)" 
                className="p-2 border rounded bg-white text-sm focus:outline-sky-500"
                value={editingServicio ? editingServicio.duracion_minutos : newServicio.duracion_minutos}
                onChange={(e) => editingServicio ? setEditingServicio({ ...editingServicio, duracion_minutos: e.target.value }) : setNewServicio({ ...newServicio, duracion_minutos: e.target.value })}
                required
              />
              <button type="submit" className="bg-sky-500 text-white py-2 rounded font-bold hover:bg-sky-600 transition">
                {editingServicio ? 'Guardar Cambios' : 'Agregar Servicio'}
              </button>
            </form>

            <div className="space-y-4">
              {servicios.map(s => (
                <div key={s.id} className="flex justify-between items-center p-4 border border-slate-100 rounded-lg hover:bg-slate-50">
                  <div>
                    <h4 className="font-bold text-slate-800">{s.nombre}</h4>
                    <p className="text-xs text-slate-500">Costo: ${s.costo} | Duración: {s.duracion_minutos} minutos</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setEditingServicio(s)} className="text-xs font-bold text-sky-600 hover:underline">Editar</button>
                    <button onClick={() => deleteServicio(s.id)} className="text-xs font-bold text-rose-500 hover:underline">Eliminar</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PESTAÑA 4: DILIGENCIAS */}
        {activeTab === 'diligencias' && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-xl font-bold text-slate-800 mb-6">Administrador de Diligencias Personales</h2>
            
            <form onSubmit={handleSaveDiligencia} className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <input 
                type="text" 
                placeholder="Título" 
                className="p-2 border rounded bg-white text-sm"
                value={editingDiligencia ? editingDiligencia.titulo : newDiligencia.titulo}
                onChange={(e) => editingDiligencia ? setEditingDiligencia({ ...editingDiligencia, titulo: e.target.value }) : setNewDiligencia({ ...newDiligencia, titulo: e.target.value })}
                required
              />
              <input 
                type="text" 
                placeholder="Descripción" 
                className="p-2 border rounded bg-white text-sm"
                value={editingDiligencia ? editingDiligencia.descripcion : newDiligencia.descripcion}
                onChange={(e) => editingDiligencia ? setEditingDiligencia({ ...editingDiligencia, descripcion: e.target.value }) : setNewDiligencia({ ...newDiligencia, descripcion: e.target.value })}
              />
              <input 
                type="datetime-local" 
                className="p-2 border rounded bg-white text-sm"
                value={editingDiligencia ? editingDiligencia.fecha_hora : newDiligencia.fecha_hora}
                onChange={(e) => editingDiligencia ? setEditingDiligencia({ ...editingDiligencia, fecha_hora: e.target.value }) : setNewDiligencia({ ...newDiligencia, fecha_hora: e.target.value })}
                required
              />
              <button type="submit" className="bg-sky-500 text-white py-2 rounded font-bold hover:bg-sky-600 transition">
                {editingDiligencia ? 'Guardar Cambios' : 'Agregar Diligencia'}
              </button>
            </form>

            <div className="space-y-4">
              {diligencias.map(d => (
                <div key={d.id} className="flex justify-between items-center p-4 border border-slate-100 rounded-lg hover:bg-slate-50">
                  <div>
                    <h4 className="font-bold text-indigo-900">{d.titulo}</h4>
                    <p className="text-xs text-slate-500">{d.descripcion}</p>
                    <p className="text-[10px] font-mono text-slate-400 mt-1">Fecha: {new Date(d.fecha_hora).toLocaleString('es-EC')}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setEditingDiligencia(d)} className="text-xs font-bold text-sky-600 hover:underline">Editar</button>
                    <button onClick={() => deleteDiligencia(d.id)} className="text-xs font-bold text-rose-500 hover:underline">Eliminar</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PESTAÑA 5: EDITAR CONTENIDO WEB */}
        {activeTab === 'web' && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 max-w-2xl">
            <h2 className="text-xl font-bold text-slate-800 mb-6">Editor Visual del Sitio Web (CMS)</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Título de la Web Principal</label>
                <div className="flex gap-2">
                  <input type="text" id="tit" defaultValue={contenido.titulo || ''} className="w-full p-2 border border-slate-300 rounded" />
                  <button onClick={() => updateWebConfig('titulo', document.getElementById('tit').value)} className="bg-slate-800 text-white px-3 py-1 text-sm rounded">Actualizar</button>
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Descripción de Cabecera</label>
                <div className="flex gap-2">
                  <textarea id="desc" defaultValue={contenido.descripcion || ''} className="w-full p-2 border border-slate-300 rounded h-24" />
                  <button onClick={() => updateWebConfig('descripcion', document.getElementById('desc').value)} className="bg-slate-800 text-white px-3 py-1 text-sm rounded align-top">Actualizar</button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">URL de la Imagen Principal (Retrato)</label>
                <div className="flex gap-2">
                  <input type="text" id="img" defaultValue={contenido.imagen_url || ''} className="w-full p-2 border border-slate-300 rounded text-xs" />
                  <button onClick={() => updateWebConfig('imagen_url', document.getElementById('img').value)} className="bg-slate-800 text-white px-3 py-1 text-sm rounded">Actualizar</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}