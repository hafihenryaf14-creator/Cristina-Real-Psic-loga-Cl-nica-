<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Panel de Administración - Cristina Real</title>
  <!-- Tailwind CSS CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  <!-- Supabase JS CDN -->
  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
</head>
<body class="bg-slate-100 font-sans min-h-screen flex flex-col">

  <!-- Header Admin -->
  <header class="bg-sky-950 text-white p-6 shadow-md">
    <div class="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
      <div>
        <h1 class="text-2xl font-bold">Panel de Administrador</h1>
        <p class="text-sm text-sky-200">Consultorio Psicológico Cristina Real</p>
      </div>
      
      <!-- Navegación por Pestañas -->
      <div class="flex bg-sky-900 rounded-lg p-1 border border-sky-800 flex-wrap gap-1">
        <button onclick="switchTab('calendario')" id="tab-calendario" class="tab-btn px-4 py-2 rounded-md text-xs font-bold uppercase transition bg-sky-500 text-white">Calendario</button>
        <button onclick="switchTab('citas')" id="tab-citas" class="tab-btn px-4 py-2 rounded-md text-xs font-bold uppercase transition text-sky-300 hover:text-white">Citas</button>
        <button onclick="switchTab('servicios')" id="tab-servicios" class="tab-btn px-4 py-2 rounded-md text-xs font-bold uppercase transition text-sky-300 hover:text-white">Servicios</button>
        <button onclick="switchTab('diligencias')" id="tab-diligencias" class="tab-btn px-4 py-2 rounded-md text-xs font-bold uppercase transition text-sky-300 hover:text-white">Diligencias</button>
        <button onclick="switchTab('web')" id="tab-web" class="tab-btn px-4 py-2 rounded-md text-xs font-bold uppercase transition text-sky-300 hover:text-white">Editar Web</button>
      </div>
    </div>
  </header>

  <main class="flex-1 max-w-7xl mx-auto p-6 w-full">

    <!-- 1. VISTA CALENDARIO / AGENDA UNIFICADA -->
    <section id="content-calendario" class="tab-content bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
      <h2 class="text-xl font-bold text-slate-800 mb-6">Agenda Unificada de Citas y Diligencias</h2>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h3 class="font-bold text-sky-800 mb-4">🟢 Citas Médicas Próximas</h3>
          <div id="calendar-citas-list" class="space-y-4"></div>
        </div>
        <div>
          <h3 class="font-bold text-indigo-800 mb-4">🟣 Diligencias Registradas</h3>
          <div id="calendar-diligencias-list" class="space-y-4"></div>
        </div>
      </div>
    </section>

    <!-- 2. VISTA VER / EDITAR / BORRAR / CONFIRMAR CITAS -->
    <section id="content-citas" class="tab-content hidden bg-white p-6 rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
      <h2 class="text-xl font-bold text-slate-800 mb-6">Gestión General de Citas</h2>
      <table class="w-full text-left border-collapse min-w-[700px]">
        <thead>
          <tr class="border-b border-slate-200 bg-slate-50 text-slate-600 text-xs font-bold uppercase">
            <th class="p-3">Código</th>
            <th class="p-3">Paciente</th>
            <th class="p-3">Cédula</th>
            <th class="p-3">Fecha/Hora</th>
            <th class="p-3">Estado</th>
            <th class="p-3">Acciones</th>
          </tr>
        </thead>
        <tbody id="citas-table-body" class="divide-y divide-slate-100 text-sm"></tbody>
      </table>

      <!-- Historial Modal/Box -->
      <div id="historial-box" class="hidden mt-8 p-6 bg-slate-50 rounded-xl border border-slate-200">
        <h3 class="font-bold text-slate-800 mb-2">Editar Historial del Paciente</h3>
        <textarea id="historial-text" class="w-full p-4 border border-slate-300 rounded-lg bg-white h-32 focus:outline-none focus:ring-2 focus:ring-sky-500"></textarea>
        <div class="flex gap-2 mt-4">
          <button onclick="guardarHistorial()" class="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-bold">Guardar Historial</button>
          <button onclick="cerrarHistorial()" class="bg-slate-400 text-white px-4 py-2 rounded-lg text-sm font-bold">Cancelar</button>
        </div>
      </div>
    </section>

    <!-- 3. VISTA SERVICIOS -->
    <section id="content-servicios" class="tab-content hidden bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
      <h2 class="text-xl font-bold text-slate-800 mb-6">Agregar y Editar Servicios</h2>
      
      <form id="form-servicio" class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8 bg-slate-50 p-4 rounded-xl border border-slate-200">
        <input type="hidden" id="serv-id" />
        <input type="text" id="serv-nombre" placeholder="Nombre del Servicio" required class="p-2 border rounded bg-white text-sm" />
        <input type="number" step="0.01" id="serv-costo" placeholder="Costo ($)" required class="p-2 border rounded bg-white text-sm" />
        <input type="number" id="serv-duracion" placeholder="Duración (minutos)" required class="p-2 border rounded bg-white text-sm" />
        <button type="submit" class="bg-sky-500 text-white py-2 rounded font-bold hover:bg-sky-600 transition">Guardar Servicio</button>
      </form>

      <div id="servicios-list" class="space-y-4"></div>
    </section>

    <!-- 4. VISTA DILIGENCIAS -->
    <section id="content-diligencias" class="tab-content hidden bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
      <h2 class="text-xl font-bold text-slate-800 mb-6">Administrar Diligencias</h2>
      
      <form id="form-diligencia" class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8 bg-slate-50 p-4 rounded-xl border border-slate-200">
        <input type="hidden" id="dil-id" />
        <input type="text" id="dil-titulo" placeholder="Título de Diligencia" required class="p-2 border rounded bg-white text-sm" />
        <input type="text" id="dil-desc" placeholder="Descripción" class="p-2 border rounded bg-white text-sm" />
        <input type="datetime-local" id="dil-fecha" required class="p-2 border rounded bg-white text-sm" />
        <button type="submit" class="bg-sky-500 text-white py-2 rounded font-bold hover:bg-sky-600 transition">Guardar Diligencia</button>
      </form>

      <div id="diligencias-list" class="space-y-4"></div>
    </section>

    <!-- 5. EDITAR TEXTOS Y FOTOS PRINCIPALES -->
    <section id="content-web" class="tab-content hidden bg-white p-6 rounded-2xl shadow-sm border border-slate-200 max-w-2xl">
      <h2 class="text-xl font-bold text-slate-800 mb-6">Editar Información del Sitio Web (CMS)</h2>
      <div class="space-y-6">
        <div>
          <label class="block text-xs font-bold uppercase text-slate-500 mb-1">Título de la Web</label>
          <div class="flex gap-2">
            <input type="text" id="cms-titulo" class="w-full p-2 border border-slate-300 rounded" />
            <button onclick="guardarCMS('titulo', document.getElementById('cms-titulo').value)" class="bg-slate-800 text-white px-3 py-1 text-sm rounded">Actualizar</button>
          </div>
        </div>
        <div>
          <label class="block text-xs font-bold uppercase text-slate-500 mb-1">Descripción Principal</label>
          <div class="flex gap-2">
            <textarea id="cms-desc" class="w-full p-2 border border-slate-300 rounded h-24"></textarea>
            <button onclick="guardarCMS('descripcion', document.getElementById('cms-desc').value)" class="bg-slate-800 text-white px-3 py-1 text-sm rounded align-top">Actualizar</button>
          </div>
        </div>
        <div>
          <label class="block text-xs font-bold uppercase text-slate-500 mb-1">URL de la Foto Principal</label>
          <div class="flex gap-2">
            <input type="text" id="cms-img" class="w-full p-2 border border-slate-300 rounded text-xs" />
            <button onclick="guardarCMS('imagen_url', document.getElementById('cms-img').value)" class="bg-slate-800 text-white px-3 py-1 text-sm rounded">Actualizar</button>
          </div>
        </div>
      </div>
    </section>

  </main>

  <!-- Lógica JavaScript Vanilla + Supabase -->
  <script>
    // ⚠️ REEMPLAZA CON TUS CREDENCIALES DE SUPABASE
    const SUPABASE_URL = "TU_SUPABASE_URL";
    const SUPABASE_ANON_KEY = "TU_SUPABASE_ANON_KEY";
    const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    let currentCitaHistorialId = null;

    // Cambiar de Pestaña
    function switchTab(tabName) {
      document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
      document.querySelectorAll('.tab-btn').forEach(el => {
        el.classList.remove('bg-sky-500', 'text-white');
        el.classList.add('text-sky-300');
      });

      document.getElementById(`content-${tabName}`).classList.remove('hidden');
      const btn = document.getElementById(`tab-${tabName}`);
      btn.classList.add('bg-sky-500', 'text-white');
      btn.classList.remove('text-sky-300');
    }

    // Cargar todos los datos desde Supabase
    async function cargarTodo() {
      const { data: citas } = await supabase.from('citas').select('*, servicios(*)').order('fecha_hora', { ascending: true });
      const { data: servicios } = await supabase.from('servicios').select('*');
      const { data: diligencias } = await supabase.from('diligencias').select('*').order('fecha_hora', { ascending: true });
      const { data: web } = await supabase.from('contenido_web').select('*');

      renderCalendario(citas || [], diligencias || []);
      renderCitas(citas || []);
      renderServicios(servicios || []);
      renderDiligencias(diligencias || []);
      renderCMS(web || []);
    }

    // Render Calendario Agenda
    function renderCalendario(citas, diligencias) {
      const citasContainer = document.getElementById('calendar-citas-list');
      citasContainer.innerHTML = citas.filter(c => c.estado !== 'cancelada').map(c => `
        <div class="p-4 bg-sky-50 border-l-4 border-sky-500 rounded-r-xl">
          <p class="font-bold text-slate-800">${c.nombre}</p>
          <p class="text-xs text-slate-500">Servicio: ${c.servicios?.nombre || 'General'}</p>
          <p class="text-xs text-slate-500 font-mono mt-1">🗓️ ${new Date(c.fecha_hora).toLocaleString('es-EC')}</p>
          <span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold mt-2 uppercase ${c.estado === 'confirmada' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${c.estado}</span>
        </div>
      `).join('') || '<p class="text-xs text-slate-400">No hay citas registradas</p>';

      const dilContainer = document.getElementById('calendar-diligencias-list');
      dilContainer.innerHTML = diligencias.map(d => `
        <div class="p-4 bg-indigo-50 border-l-4 border-indigo-500 rounded-r-xl">
          <p class="font-bold text-slate-800">${d.titulo}</p>
          <p class="text-xs text-slate-600 mt-1">${d.descripcion || ''}</p>
          <p class="text-xs text-indigo-700 font-mono mt-2">🗓️ ${new Date(d.fecha_hora).toLocaleString('es-EC')}</p>
        </div>
      `).join('') || '<p class="text-xs text-slate-400">No hay diligencias programadas</p>';
    }

    // Render Citas Tabla
    function renderCitas(citas) {
      const tbody = document.getElementById('citas-table-body');
      tbody.innerHTML = citas.map(c => `
        <tr class="hover:bg-slate-50">
          <td class="p-3 font-mono font-bold text-sky-800">${c.codigo_unico}</td>
          <td class="p-3 font-medium">${c.nombre}<br><span class="text-xs text-slate-500">${c.telefono}</span></td>
          <td class="p-3 text-slate-600">${c.cedula}</td>
          <td class="p-3 font-mono text-xs">${new Date(c.fecha_hora).toLocaleString('es-EC')}</td>
          <td class="p-3"><span class="px-2 py-1 rounded-full text-xs font-bold uppercase ${c.estado === 'confirmada' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${c.estado}</span></td>
          <td class="p-3 space-x-1">
            <button onclick="confirmarCita(${c.id})" class="bg-emerald-500 text-white px-2 py-1 rounded text-xs hover:bg-emerald-600">Confirmar</button>
            <button onclick="borrarCita(${c.id})" class="bg-rose-500 text-white px-2 py-1 rounded text-xs hover:bg-rose-600">Borrar</button>
            <button onclick="abrirHistorial(${c.id}, '${encodeURIComponent(c.historial_paciente || '')}')" class="bg-slate-700 text-white px-2 py-1 rounded text-xs hover:bg-slate-800">Historial</button>
            <button onclick="enviarWA('${c.telefono}', '${c.nombre}', '${encodeURIComponent(c.historial_paciente || '')}')" class="bg-sky-500 text-white px-2 py-1 rounded text-xs hover:bg-sky-600">Enviar WA</button>
          </td>
        </tr>
      `).join('');
    }

    async function confirmarCita(id) {
      await supabase.from('citas').update({ estado: 'confirmada' }).eq('id', id);
      cargarTodo();
    }

    async function borrarCita(id) {
      if (confirm('¿Deseas eliminar esta cita?')) {
        await supabase.from('citas').delete().eq('id', id);
        cargarTodo();
      }
    }

    function abrirHistorial(id, hist) {
      currentCitaHistorialId = id;
      document.getElementById('historial-text').value = decodeURIComponent(hist);
      document.getElementById('historial-box').classList.remove('hidden');
    }

    function cerrarHistorial() {
      document.getElementById('historial-box').classList.add('hidden');
      currentCitaHistorialId = null;
    }

    async function guardarHistorial() {
      const text = document.getElementById('historial-text').value;
      await supabase.from('citas').update({ historial_paciente: text }).eq('id', currentCitaHistorialId);
      alert('Historial actualizado.');
      cerrarHistorial();
      cargarTodo();
    }

    function enviarWA(telefono, nombre, hist) {
      const historialLimpio = decodeURIComponent(hist);
      const msg = `*INFORME CLÍNICO / INSTRUCCIONES DE PACIENTE* 🩺\n\n` +
        `• *Paciente:* ${nombre}\n` +
        `• *Historial / Recomendaciones:* \n${historialLimpio || 'Sin historial registrado.'}`;
      window.open(`https://wa.me/593${telefono.substring(1)}?text=${encodeURIComponent(msg)}`, '_blank');
    }

    // CRUD Servicios
    function renderServicios(servicios) {
      document.getElementById('servicios-list').innerHTML = servicios.map(s => `
        <div class="flex justify-between items-center p-4 border border-slate-100 rounded-lg">
          <div>
            <h4 class="font-bold text-slate-800">${s.nombre}</h4>
            <p class="text-xs text-slate-500">Costo: $${s.costo} | Duración: ${s.duracion_minutos} min</p>
          </div>
          <button onclick="borrarServicio(${s.id})" class="text-xs font-bold text-rose-500 hover:underline">Eliminar</button>
        </div>
      `).join('');
    }

    document.getElementById('form-servicio').addEventListener('submit', async (e) => {
      e.preventDefault();
      await supabase.from('servicios').insert([{
        nombre: document.getElementById('serv-nombre').value,
        costo: parseFloat(document.getElementById('serv-costo').value),
        duracion_minutos: parseInt(document.getElementById('serv-duracion').value)
      }]);
      e.target.reset();
      cargarTodo();
    });

    async function borrarServicio(id) {
      if (confirm('¿Eliminar servicio?')) {
        await supabase.from('servicios').delete().eq('id', id);
        cargarTodo();
      }
    }

    // CRUD Diligencias
    function renderDiligencias(diligencias) {
      document.getElementById('diligencias-list').innerHTML = diligencias.map(d => `
        <div class="flex justify-between items-center p-4 border border-slate-100 rounded-lg">
          <div>
            <h4 class="font-bold text-indigo-900">${d.titulo}</h4>
            <p class="text-xs text-slate-500">${d.descripcion || ''}</p>
            <p class="text-[10px] font-mono text-slate-400 mt-1">Fecha: ${new Date(d.fecha_hora).toLocaleString('es-EC')}</p>
          </div>
          <button onclick="borrarDiligencia(${d.id})" class="text-xs font-bold text-rose-500 hover:underline">Eliminar</button>
        </div>
      `).join('');
    }

    document.getElementById('form-diligencia').addEventListener('submit', async (e) => {
      e.preventDefault();
      await supabase.from('diligencias').insert([{
        titulo: document.getElementById('dil-titulo').value,
        descripcion: document.getElementById('dil-desc').value,
        fecha_hora: document.getElementById('dil-fecha').value
      }]);
      e.target.reset();
      cargarTodo();
    });

    async function borrarDiligencia(id) {
      if (confirm('¿Eliminar diligencia?')) {
        await supabase.from('diligencias').delete().eq('id', id);
        cargarTodo();
      }
    }

    // CMS Editor
    function renderCMS(web) {
      web.forEach(item => {
        if (item.clave === 'titulo') document.getElementById('cms-titulo').value = item.valor;
        if (item.clave === 'descripcion') document.getElementById('cms-desc').value = item.valor;
        if (item.clave === 'imagen_url') document.getElementById('cms-img').value = item.valor;
      });
    }

    async function guardarCMS(clave, valor) {
      await supabase.from('contenido_web').upsert({ clave, valor, tipo: 'texto' });
      alert('Página web actualizada.');
      cargarTodo();
    }

    // Cargar aplicación al entrar
    cargarTodo();
  </script>
</body>
</html>
