#!/usr/bin/env node
'use strict';

const readline = require('readline');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const DEMOS_DIR = path.join(ROOT, 'demos');

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];
const MES_ACTUAL = MESES[new Date().getMonth()];
const ANIO_ACTUAL = new Date().getFullYear();

// ── Helpers ───────────────────────────────────────────────────────────────────

function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function ask(rl, question) {
  return new Promise(resolve => rl.question(question, resolve));
}

function copyDir(src, dest, skip = []) {
  if (skip.includes(path.basename(src))) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyDir(path.join(src, entry), path.join(dest, entry), skip);
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

function patchFile(filePath, patches) {
  let src;
  try { src = fs.readFileSync(filePath, 'utf8'); } catch { return; }
  let out = src;
  for (const [find, replace] of patches) {
    if (find instanceof RegExp) {
      out = out.replace(find, replace);
    } else {
      out = out.split(find).join(replace);
    }
  }
  if (out !== src) fs.writeFileSync(filePath, out, 'utf8');
}

function patchAllSource(dir, patches) {
  const VALID = ['.tsx', '.ts', '.css', '.json', '.mjs', '.js'];
  const SKIP_DIRS = ['node_modules', '.next'];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && !SKIP_DIRS.includes(entry.name)) {
      patchAllSource(full, patches);
    } else if (entry.isFile() && VALID.some(ext => entry.name.endsWith(ext))) {
      patchFile(full, patches);
    }
  }
}

function tryExec(cmd, opts = {}) {
  try { execSync(cmd, { stdio: 'pipe', ...opts }); return true; } catch { return false; }
}

// ── Sector definitions ────────────────────────────────────────────────────────

const SECTORES = {
  peluqueria: {
    label: 'Peluquería',
    termAlumnos: 'Clientes',
    termAlumno: 'Cliente',
    termCobros: 'Servicios',
    termCinturon: 'Servicio',
    termCuota: 'Precio del servicio (€)',
    termDojo: 'salón',
    termNuevoAlumno: 'Nueva clienta',
    termAlumnoAdded: 'Clienta añadida',
    termReminder: 'clientes con pagos pendientes',
    termContacto: 'Cliente',
    description: 'Gestión de servicios y clientes',
    color: '#E91E63',
    colorHover: '#C2185B',
    iconAlumnos: '💇',
    iconCobros: '✂️',
    clases: [
      { id: 'infantil', nombre: 'Mañana', hora: '09:00-14:00', aforo: 15 },
      { id: 'adultos',  nombre: 'Tarde',  hora: '16:00-20:00', aforo: 12 },
    ],
    cinturones: ['corte', 'tinte', 'mechas', 'manicura', 'pedicura'],
    cinturonColors: `{
  corte:    'bg-blue-100 text-blue-800',
  tinte:    'bg-purple-100 text-purple-800',
  mechas:   'bg-amber-100 text-amber-800',
  manicura: 'bg-pink-100 text-pink-800',
  pedicura: 'bg-green-100 text-green-800',
}`,
    mensajeWA: (bizum) =>
      `Hola, te recordamos que tienes un servicio pendiente de pago. Puedes abonar por Bizum al ${bizum} o en el salón. ¡Gracias!`,
    datos: () => [
      { id:1,  nombre:'María',    apellidos:'García López',     fechaNacimiento:'1985-03-15', cinturon:'tinte',    cuotaMensual:45, tutor:null, estadoPago:'pagado'             },
      { id:2,  nombre:'Ana',      apellidos:'Martínez Ruiz',    fechaNacimiento:'1990-07-22', cinturon:'mechas',   cuotaMensual:60, tutor:null, estadoPago:'pagado'             },
      { id:3,  nombre:'Laura',    apellidos:'Sánchez Vega',     fechaNacimiento:'1988-11-08', cinturon:'corte',    cuotaMensual:25, tutor:null, estadoPago:'pendiente', diasPendiente:8  },
      { id:4,  nombre:'Carmen',   apellidos:'López Mora',       fechaNacimiento:'1975-04-12', cinturon:'manicura', cuotaMensual:30, tutor:null, estadoPago:'pagado'             },
      { id:5,  nombre:'Isabel',   apellidos:'Pérez Castro',     fechaNacimiento:'1992-09-30', cinturon:'tinte',    cuotaMensual:45, tutor:null, estadoPago:'pendiente', diasPendiente:11 },
      { id:6,  nombre:'Sofía',    apellidos:'Torres Gil',       fechaNacimiento:'1987-02-18', cinturon:'mechas',   cuotaMensual:60, tutor:null, estadoPago:'pagado'             },
      { id:7,  nombre:'Patricia', apellidos:'Ramírez Blanco',   fechaNacimiento:'1995-05-25', cinturon:'corte',    cuotaMensual:25, tutor:null, estadoPago:'pendiente', diasPendiente:12 },
      { id:8,  nombre:'Elena',    apellidos:'Gómez Sanz',       fechaNacimiento:'1983-12-03', cinturon:'pedicura', cuotaMensual:35, tutor:null, estadoPago:'pagado'             },
      { id:9,  nombre:'Lucía',    apellidos:'Navarro Ramos',    fechaNacimiento:'1991-08-14', cinturon:'tinte',    cuotaMensual:45, tutor:null, estadoPago:'pendiente', diasPendiente:5  },
      { id:10, nombre:'Rosa',     apellidos:'Jiménez Vidal',    fechaNacimiento:'1980-01-20', cinturon:'manicura', cuotaMensual:30, tutor:null, estadoPago:'pagado'             },
      { id:11, nombre:'Pilar',    apellidos:'Fernández Ortega', fechaNacimiento:'1986-06-11', cinturon:'mechas',   cuotaMensual:60, tutor:null, estadoPago:'pendiente', diasPendiente:3  },
      { id:12, nombre:'Marta',    apellidos:'Moreno Herrera',   fechaNacimiento:'1993-10-07', cinturon:'corte',    cuotaMensual:25, tutor:null, estadoPago:'pagado'             },
    ],
  },

  gimnasio: {
    label: 'Gimnasio',
    termAlumnos: 'Socios',
    termAlumno: 'Socio',
    termCobros: 'Cuotas',
    termCinturon: 'Plan',
    termCuota: 'Cuota mensual (€)',
    termDojo: 'gimnasio',
    termNuevoAlumno: 'Nuevo socio',
    termAlumnoAdded: 'Socio añadido',
    termReminder: 'socios con cuotas pendientes',
    termContacto: 'Socio',
    description: 'Gestión de cuotas y socios',
    color: '#FF5722',
    colorHover: '#E64A19',
    iconAlumnos: '💪',
    iconCobros: '💳',
    clases: [
      { id: 'infantil', nombre: 'Mañana', hora: '08:00-11:00', aforo: 30 },
      { id: 'adultos',  nombre: 'Tarde',  hora: '17:00-21:00', aforo: 40 },
    ],
    cinturones: ['mensual', 'trimestral', 'semestral', 'anual'],
    cinturonColors: `{
  mensual:    'bg-blue-100 text-blue-800',
  trimestral: 'bg-green-100 text-green-800',
  semestral:  'bg-amber-100 text-amber-800',
  anual:      'bg-purple-100 text-purple-800',
}`,
    mensajeWA: (bizum) =>
      `Hola, te recordamos que tu cuota de este mes está pendiente. Puedes abonar por Bizum al ${bizum} o en recepción. ¡Gracias!`,
    datos: () => [
      { id:1,  nombre:'Carlos',   apellidos:'García Sanz',     fechaNacimiento:'1990-03-15', cinturon:'mensual',    cuotaMensual:35, tutor:null, estadoPago:'pagado'             },
      { id:2,  nombre:'Miguel',   apellidos:'Martín López',    fechaNacimiento:'1985-07-22', cinturon:'trimestral', cuotaMensual:30, tutor:null, estadoPago:'pagado'             },
      { id:3,  nombre:'Sara',     apellidos:'Ruiz Pérez',      fechaNacimiento:'1995-11-08', cinturon:'mensual',    cuotaMensual:35, tutor:null, estadoPago:'pendiente', diasPendiente:8  },
      { id:4,  nombre:'Javier',   apellidos:'Torres Castro',   fechaNacimiento:'1988-04-12', cinturon:'anual',      cuotaMensual:25, tutor:null, estadoPago:'pagado'             },
      { id:5,  nombre:'Laura',    apellidos:'Gómez Vega',      fechaNacimiento:'1992-09-30', cinturon:'mensual',    cuotaMensual:35, tutor:null, estadoPago:'pendiente', diasPendiente:11 },
      { id:6,  nombre:'David',    apellidos:'López Mora',      fechaNacimiento:'1987-02-18', cinturon:'trimestral', cuotaMensual:30, tutor:null, estadoPago:'pagado'             },
      { id:7,  nombre:'Ana',      apellidos:'Vega Blanco',     fechaNacimiento:'1993-05-25', cinturon:'mensual',    cuotaMensual:35, tutor:null, estadoPago:'pendiente', diasPendiente:12 },
      { id:8,  nombre:'Pablo',    apellidos:'Ramírez Gil',     fechaNacimiento:'1991-12-03', cinturon:'anual',      cuotaMensual:25, tutor:null, estadoPago:'pagado'             },
      { id:9,  nombre:'María',    apellidos:'Navarro Sanz',    fechaNacimiento:'1989-08-14', cinturon:'trimestral', cuotaMensual:30, tutor:null, estadoPago:'pendiente', diasPendiente:5  },
      { id:10, nombre:'Álvaro',   apellidos:'Fernández Ramos', fechaNacimiento:'1994-01-20', cinturon:'mensual',    cuotaMensual:35, tutor:null, estadoPago:'pagado'             },
      { id:11, nombre:'Cristina', apellidos:'Ortega Vidal',    fechaNacimiento:'1986-06-11', cinturon:'semestral',  cuotaMensual:28, tutor:null, estadoPago:'pendiente', diasPendiente:3  },
      { id:12, nombre:'Roberto',  apellidos:'Moreno Herrera',  fechaNacimiento:'1990-10-07', cinturon:'anual',      cuotaMensual:25, tutor:null, estadoPago:'pagado'             },
    ],
  },

  clinica: {
    label: 'Clínica',
    termAlumnos: 'Pacientes',
    termAlumno: 'Paciente',
    termCobros: 'Tratamientos',
    termCinturon: 'Tratamiento',
    termCuota: 'Precio sesión (€)',
    termDojo: 'clínica',
    termNuevoAlumno: 'Nuevo paciente',
    termAlumnoAdded: 'Paciente añadido',
    termReminder: 'pacientes con pagos pendientes',
    termContacto: 'Paciente',
    description: 'Gestión de pacientes y tratamientos',
    color: '#0288D1',
    colorHover: '#0277BD',
    iconAlumnos: '🏥',
    iconCobros: '💊',
    clases: [
      { id: 'infantil', nombre: 'Mañana', hora: '09:00-14:00', aforo: 10 },
      { id: 'adultos',  nombre: 'Tarde',  hora: '16:00-20:00', aforo: 8  },
    ],
    cinturones: ['consulta', 'fisioterapia', 'psicología', 'podología', 'nutrición'],
    cinturonColors: `{
  consulta:     'bg-gray-100 text-gray-800',
  fisioterapia: 'bg-blue-100 text-blue-800',
  psicología:   'bg-purple-100 text-purple-800',
  podología:    'bg-green-100 text-green-800',
  nutrición:    'bg-amber-100 text-amber-800',
}`,
    mensajeWA: (bizum) =>
      `Hola, te recordamos que tienes un pago pendiente de tu tratamiento. Puedes abonar por Bizum al ${bizum}. ¡Gracias!`,
    datos: () => [
      { id:1,  nombre:'María',     apellidos:'García López',    fechaNacimiento:'1975-03-15', cinturon:'fisioterapia', cuotaMensual:60, tutor:null, estadoPago:'pagado'             },
      { id:2,  nombre:'Antonio',   apellidos:'Martín Sanz',     fechaNacimiento:'1968-07-22', cinturon:'consulta',     cuotaMensual:35, tutor:null, estadoPago:'pagado'             },
      { id:3,  nombre:'Carmen',    apellidos:'Ruiz Pérez',      fechaNacimiento:'1980-11-08', cinturon:'psicología',   cuotaMensual:55, tutor:null, estadoPago:'pendiente', diasPendiente:8  },
      { id:4,  nombre:'Manuel',    apellidos:'Torres Castro',   fechaNacimiento:'1955-04-12', cinturon:'fisioterapia', cuotaMensual:60, tutor:null, estadoPago:'pagado'             },
      { id:5,  nombre:'Isabel',    apellidos:'Gómez Vega',      fechaNacimiento:'1990-09-30', cinturon:'podología',    cuotaMensual:45, tutor:null, estadoPago:'pendiente', diasPendiente:11 },
      { id:6,  nombre:'José',      apellidos:'López Mora',      fechaNacimiento:'1965-02-18', cinturon:'consulta',     cuotaMensual:35, tutor:null, estadoPago:'pagado'             },
      { id:7,  nombre:'Ana',       apellidos:'Vega Blanco',     fechaNacimiento:'2010-05-25', cinturon:'psicología',   cuotaMensual:55, tutor:{ nombre:'Pilar Vega', telefono:'667890123' }, estadoPago:'pendiente', diasPendiente:12 },
      { id:8,  nombre:'Luis',      apellidos:'Ramírez Gil',     fechaNacimiento:'1972-12-03', cinturon:'fisioterapia', cuotaMensual:60, tutor:null, estadoPago:'pagado'             },
      { id:9,  nombre:'Rosa',      apellidos:'Navarro Sanz',    fechaNacimiento:'1985-08-14', cinturon:'podología',    cuotaMensual:45, tutor:null, estadoPago:'pendiente', diasPendiente:5  },
      { id:10, nombre:'Pablo',     apellidos:'Fernández Ramos', fechaNacimiento:'1970-01-20', cinturon:'consulta',     cuotaMensual:35, tutor:null, estadoPago:'pagado'             },
      { id:11, nombre:'Laura',     apellidos:'Ortega Vidal',    fechaNacimiento:'2008-06-11', cinturon:'psicología',   cuotaMensual:55, tutor:{ nombre:'Carlos Ortega', telefono:'601234567' }, estadoPago:'pendiente', diasPendiente:3 },
      { id:12, nombre:'Francisco', apellidos:'Moreno Herrera',  fechaNacimiento:'1960-10-07', cinturon:'nutrición',    cuotaMensual:50, tutor:null, estadoPago:'pagado'             },
    ],
  },

  academia: {
    label: 'Academia',
    termAlumnos: 'Alumnos',
    termAlumno: 'Alumno',
    termCobros: 'Matrículas',
    termCinturon: 'Curso',
    termCuota: 'Cuota mensual (€)',
    termDojo: 'academia',
    termNuevoAlumno: 'Nuevo alumno',
    termAlumnoAdded: 'Alumno añadido',
    termReminder: 'alumnos con matrículas pendientes',
    termContacto: 'Tutor',
    description: 'Gestión de alumnos y matrículas',
    color: '#7B1FA2',
    colorHover: '#6A1B9A',
    iconAlumnos: '📚',
    iconCobros: '💳',
    clases: [
      { id: 'infantil', nombre: 'Mañana', hora: '09:00-13:00', aforo: 15 },
      { id: 'adultos',  nombre: 'Tarde',  hora: '17:00-21:00', aforo: 20 },
    ],
    cinturones: ['inglés A1', 'inglés B2', 'inglés C1', 'matemáticas', 'programación'],
    cinturonColors: `{
  'inglés A1':   'bg-blue-100 text-blue-800',
  'inglés B2':   'bg-green-100 text-green-800',
  'inglés C1':   'bg-amber-100 text-amber-800',
  matemáticas:  'bg-purple-100 text-purple-800',
  programación: 'bg-gray-100 text-gray-800',
}`,
    mensajeWA: (bizum) =>
      `Hola, te recordamos que la matrícula de este mes está pendiente de pago. Puedes abonar por Bizum al ${bizum} o en la academia. ¡Gracias!`,
    datos: () => [
      { id:1,  nombre:'Lucía',     apellidos:'García López',    fechaNacimiento:'2008-03-15', cinturon:'inglés B2',   cuotaMensual:80, tutor:{ nombre:'Marta García',    telefono:'612345678' }, estadoPago:'pagado'             },
      { id:2,  nombre:'Diego',     apellidos:'Martín Sanz',     fechaNacimiento:'2007-07-22', cinturon:'matemáticas', cuotaMensual:70, tutor:{ nombre:'Carlos Martín',   telefono:'623456789' }, estadoPago:'pagado'             },
      { id:3,  nombre:'Sara',      apellidos:'Ruiz Pérez',      fechaNacimiento:'2010-11-08', cinturon:'inglés A1',   cuotaMensual:60, tutor:{ nombre:'Ana Ruiz',        telefono:'634567890' }, estadoPago:'pendiente', diasPendiente:8  },
      { id:4,  nombre:'Javier',    apellidos:'Torres Castro',   fechaNacimiento:'1995-04-12', cinturon:'programación',cuotaMensual:90, tutor:null,                                                 estadoPago:'pagado'             },
      { id:5,  nombre:'Marina',    apellidos:'Gómez Vega',      fechaNacimiento:'2009-09-30', cinturon:'inglés B2',   cuotaMensual:80, tutor:{ nombre:'Elena Gómez',     telefono:'645678901' }, estadoPago:'pendiente', diasPendiente:11 },
      { id:6,  nombre:'Andrés',    apellidos:'López Mora',      fechaNacimiento:'2006-02-18', cinturon:'matemáticas', cuotaMensual:70, tutor:{ nombre:'Pablo López',     telefono:'656789012' }, estadoPago:'pagado'             },
      { id:7,  nombre:'Carmen',    apellidos:'Vega Blanco',     fechaNacimiento:'2011-05-25', cinturon:'inglés A1',   cuotaMensual:60, tutor:{ nombre:'María Vega',      telefono:'667890123' }, estadoPago:'pendiente', diasPendiente:12 },
      { id:8,  nombre:'Hugo',      apellidos:'Ramírez Gil',     fechaNacimiento:'2008-12-03', cinturon:'inglés C1',   cuotaMensual:95, tutor:{ nombre:'Jorge Ramírez',   telefono:'678901234' }, estadoPago:'pagado'             },
      { id:9,  nombre:'Valentina', apellidos:'Navarro Sanz',    fechaNacimiento:'2009-08-14', cinturon:'inglés B2',   cuotaMensual:80, tutor:{ nombre:'Laura Navarro',   telefono:'689012345' }, estadoPago:'pendiente', diasPendiente:5  },
      { id:10, nombre:'Marcos',    apellidos:'Fernández Ramos', fechaNacimiento:'1998-01-20', cinturon:'programación',cuotaMensual:90, tutor:null,                                                 estadoPago:'pagado'             },
      { id:11, nombre:'Paula',     apellidos:'Ortega Vidal',    fechaNacimiento:'2007-06-11', cinturon:'matemáticas', cuotaMensual:70, tutor:{ nombre:'Antonio Ortega',  telefono:'601234567' }, estadoPago:'pendiente', diasPendiente:3  },
      { id:12, nombre:'Sofía',     apellidos:'Moreno Herrera',  fechaNacimiento:'2010-10-07', cinturon:'inglés B2',   cuotaMensual:80, tutor:{ nombre:'Isabel Moreno',   telefono:'612345670' }, estadoPago:'pagado'             },
    ],
  },

  restaurante: {
    label: 'Restaurante',
    termAlumnos: 'Clientes',
    termAlumno: 'Cliente',
    termCobros: 'Reservas',
    termCinturon: 'Zona',
    termCuota: 'Gasto medio (€)',
    termDojo: 'restaurante',
    termNuevoAlumno: 'Nueva reserva',
    termAlumnoAdded: 'Reserva añadida',
    termReminder: 'clientes con pagos pendientes',
    termContacto: 'Cliente',
    description: 'Gestión de reservas y clientes',
    color: '#D32F2F',
    colorHover: '#C62828',
    iconAlumnos: '👤',
    iconCobros: '🍽️',
    clases: [
      { id: 'infantil', nombre: 'Mediodía', hora: '13:00-16:00', aforo: 50 },
      { id: 'adultos',  nombre: 'Noche',    hora: '20:00-23:30', aforo: 50 },
    ],
    cinturones: ['interior', 'terraza', 'privado', 'barra'],
    cinturonColors: `{
  interior: 'bg-blue-100 text-blue-800',
  terraza:  'bg-green-100 text-green-800',
  privado:  'bg-purple-100 text-purple-800',
  barra:    'bg-gray-100 text-gray-800',
}`,
    mensajeWA: (bizum) =>
      `Hola, te recordamos que tienes una reserva con pago pendiente. Puedes abonar por Bizum al ${bizum} o llamarnos. ¡Gracias!`,
    datos: () => [
      { id:1,  nombre:'Roberto',   apellidos:'García Vidal',   fechaNacimiento:'1980-03-15', cinturon:'interior', cuotaMensual:45, tutor:null, estadoPago:'pagado'             },
      { id:2,  nombre:'Pilar',     apellidos:'Martín Sanz',    fechaNacimiento:'1985-07-22', cinturon:'terraza',  cuotaMensual:35, tutor:null, estadoPago:'pagado'             },
      { id:3,  nombre:'Manuel',    apellidos:'Ruiz López',     fechaNacimiento:'1978-11-08', cinturon:'privado',  cuotaMensual:80, tutor:null, estadoPago:'pendiente', diasPendiente:8  },
      { id:4,  nombre:'Carmen',    apellidos:'Torres Gil',     fechaNacimiento:'1992-04-12', cinturon:'interior', cuotaMensual:45, tutor:null, estadoPago:'pagado'             },
      { id:5,  nombre:'Antonio',   apellidos:'Gómez Pérez',   fechaNacimiento:'1975-09-30', cinturon:'terraza',  cuotaMensual:35, tutor:null, estadoPago:'pendiente', diasPendiente:11 },
      { id:6,  nombre:'Isabel',    apellidos:'López Castro',   fechaNacimiento:'1988-02-18', cinturon:'interior', cuotaMensual:45, tutor:null, estadoPago:'pagado'             },
      { id:7,  nombre:'Francisco', apellidos:'Vega Blanco',    fechaNacimiento:'1983-05-25', cinturon:'privado',  cuotaMensual:80, tutor:null, estadoPago:'pendiente', diasPendiente:12 },
      { id:8,  nombre:'María',     apellidos:'Ramírez Mora',   fechaNacimiento:'1990-12-03', cinturon:'interior', cuotaMensual:45, tutor:null, estadoPago:'pagado'             },
      { id:9,  nombre:'José',      apellidos:'Navarro Ramos',  fechaNacimiento:'1982-08-14', cinturon:'barra',    cuotaMensual:25, tutor:null, estadoPago:'pendiente', diasPendiente:5  },
      { id:10, nombre:'Lucía',     apellidos:'Fernández Sanz', fechaNacimiento:'1995-01-20', cinturon:'interior', cuotaMensual:45, tutor:null, estadoPago:'pagado'             },
      { id:11, nombre:'Miguel',    apellidos:'Ortega Vidal',   fechaNacimiento:'1979-06-11', cinturon:'privado',  cuotaMensual:80, tutor:null, estadoPago:'pendiente', diasPendiente:3  },
      { id:12, nombre:'Ana',       apellidos:'Moreno Herrera', fechaNacimiento:'1987-10-07', cinturon:'terraza',  cuotaMensual:35, tutor:null, estadoPago:'pagado'             },
    ],
  },

  dojo: {
    label: 'Dojo / Artes marciales',
    termAlumnos: 'Alumnos',
    termAlumno: 'Alumno',
    termCobros: 'Cobros',
    termCinturon: 'Cinturón',
    termCuota: 'Cuota mensual (€)',
    termDojo: 'dojo',
    termNuevoAlumno: 'Nuevo alumno',
    termAlumnoAdded: 'Alumno añadido',
    termReminder: 'familias con cuotas pendientes',
    termContacto: 'Tutor',
    description: 'Gestión de cuotas',
    color: '#B23A48',
    colorHover: '#a02d3c',
    iconAlumnos: '👥',
    iconCobros: '💰',
    clases: [
      { id: 'infantil', nombre: 'Infantil', hora: '17:00-18:00', aforo: 20 },
      { id: 'adultos',  nombre: 'Adultos',  hora: '19:00-20:00', aforo: 25 },
    ],
    cinturones: ['blanco', 'amarillo', 'naranja', 'verde', 'azul', 'marrón', 'negro'],
    cinturonColors: `{
  blanco:   'bg-gray-200 text-gray-800',
  amarillo: 'bg-yellow-200 text-yellow-800',
  naranja:  'bg-orange-200 text-orange-800',
  verde:    'bg-green-200 text-green-800',
  azul:     'bg-blue-200 text-blue-800',
  marrón:   'bg-amber-200 text-amber-800',
  negro:    'bg-gray-800 text-white',
}`,
    mensajeWA: (bizum) =>
      `Hola, te recordamos que la cuota de ${MES_ACTUAL.toLowerCase()} está pendiente. Cuando puedas: Bizum ${bizum} o efectivo en el dojo. ¡Gracias y oss! 🥋`,
    datos: () => JSON.parse(fs.readFileSync(path.join(ROOT, 'data/alumnos.json'), 'utf8')),
  },
};

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  console.log('\n🎯  Generador de demos personalizado\n');

  // 1. Datos del negocio
  const nombre = (await ask(rl, '📛  Nombre del negocio (ej: Peluquería Ana): ')).trim();
  if (!nombre) { console.error('El nombre es obligatorio'); process.exit(1); }

  const sectorKeys = Object.keys(SECTORES);
  console.log('\nSectores disponibles:');
  sectorKeys.forEach((k, i) => console.log(`  ${i + 1}. ${k.padEnd(12)} — ${SECTORES[k].label}`));

  let sectorKey;
  while (!sectorKey) {
    const input = (await ask(rl, '\n🏢  Sector (nombre o número): ')).trim().toLowerCase();
    if (SECTORES[input]) {
      sectorKey = input;
    } else {
      const n = parseInt(input, 10);
      if (n >= 1 && n <= sectorKeys.length) sectorKey = sectorKeys[n - 1];
      else console.log('  ⚠  Opción no válida. Escribe el nombre o el número.');
    }
  }

  const ciudad  = (await ask(rl, '🏙️   Ciudad: ')).trim() || 'España';
  const bizum   = (await ask(rl, '📱  Teléfono Bizum: ')).trim() || '612 345 678';

  const sector  = SECTORES[sectorKey];
  const slug    = slugify(nombre);
  const demoDir = path.join(DEMOS_DIR, slug);

  console.log(`\n⚙️   Generando demo "${nombre}" [${sector.label}] en /demos/${slug} ...\n`);

  // 2. Crear carpeta (borrando si ya existe)
  if (fs.existsSync(demoDir)) {
    console.log(`  ⚠  La carpeta /demos/${slug} ya existe — se sobreescribirá.`);
    fs.rmSync(demoDir, { recursive: true, force: true });
  }
  fs.mkdirSync(DEMOS_DIR, { recursive: true });

  // 3. Copiar proyecto (sin .git, node_modules, .next, demos, .claude, .env*)
  const SKIP = ['.git', 'node_modules', '.next', 'demos', '.claude',
                '.env', '.env.local', '.env.development.local', '.env.production.local'];
  for (const entry of fs.readdirSync(ROOT)) {
    if (SKIP.includes(entry)) continue;
    copyDir(path.join(ROOT, entry), path.join(demoDir, entry), SKIP);
  }
  console.log('  ✓ Archivos copiados');

  // 4. Reemplazar colores globalmente
  patchAllSource(demoDir, [
    ['#B23A48', sector.color],
    ['#a02d3c', sector.colorHover],
  ]);
  console.log('  ✓ Colores actualizados →', sector.color);

  // 5. Textos — app/layout.tsx
  patchFile(path.join(demoDir, 'app/layout.tsx'), [
    ['title: "Karate Lagos"',        `title: "${nombre}"`],
    ['description: "Gestión de cuotas"', `description: "${sector.description}"`],
  ]);

  // 6. Textos — lib/storage.ts
  patchFile(path.join(demoDir, 'lib/storage.ts'), [
    ["'alumnos_karate'", `'${slug}_data'`],
    ["'config_karate'",  `'${slug}_config'`],
    ["dojoNombre: 'Karate Lagos'",
     `dojoNombre: '${nombre}'`],
    ["dojoBizum: '612 345 678'",
     `dojoBizum: '${bizum}'`],
    ["dojoDireccion: 'Av. de Levante 124, Rivas-Vaciamadrid'",
     `dojoDireccion: '${ciudad}'`],
    ["mensajeWhatsApp: 'Hola, te recordamos que la cuota de mayo está pendiente. Cuando puedas: Bizum 612345678 o efectivo en el dojo. ¡Gracias y oss! 🥋'",
     `mensajeWhatsApp: '${sector.mensajeWA(bizum)}'`],
  ]);

  // 7. Textos — components/BottomNav.tsx
  patchFile(path.join(demoDir, 'components/BottomNav.tsx'), [
    ["label: 'Cobros'",  `label: '${sector.termCobros}'`],
    ["label: 'Alumnos'", `label: '${sector.termAlumnos}'`],
    ["icon: '💰'",       `icon: '${sector.iconCobros}'`],
    ["icon: '👥'",       `icon: '${sector.iconAlumnos}'`],
  ]);

  // 8. Textos — app/cobros/page.tsx
  patchFile(path.join(demoDir, 'app/cobros/page.tsx'), [
    [`Cobros Mayo 2026`,
     `${sector.termCobros} ${MES_ACTUAL} ${ANIO_ACTUAL}`],
    [`a los {alumnos.length} alumnos que asistieron hoy`,
     `a los {alumnos.length} ${sector.termAlumnos.toLowerCase()} que asistieron hoy`],
  ]);

  // 9. Textos — app/alumnos/page.tsx  (cinturonColors + título)
  const cinturonColorsOriginal = `const cinturonColors: Record<string, string> = {
  blanco: 'bg-gray-200 text-gray-800',
  amarillo: 'bg-yellow-200 text-yellow-800',
  naranja: 'bg-orange-200 text-orange-800',
  verde: 'bg-green-200 text-green-800',
  azul: 'bg-blue-200 text-blue-800',
  marrón: 'bg-amber-200 text-amber-800',
  negro: 'bg-gray-800 text-white',
};`;
  patchFile(path.join(demoDir, 'app/alumnos/page.tsx'), [
    [cinturonColorsOriginal,
     `const cinturonColors: Record<string, string> = ${sector.cinturonColors};`],
    ['>Alumnos<', `>${sector.termAlumnos}<`],
  ]);

  // 10. Textos — app/alumnos/nuevo/page.tsx
  patchFile(path.join(demoDir, 'app/alumnos/nuevo/page.tsx'), [
    ["const cinturones = ['blanco', 'amarillo', 'naranja', 'verde', 'azul', 'marrón', 'negro'];",
     `const cinturones = [${sector.cinturones.map(c => `'${c}'`).join(', ')}];`],
    ["'Cinturón'",       `'${sector.termCinturon}'`],
    ['Nuevo alumno',      sector.termNuevoAlumno],
    ["alert('Alumno añadido')", `alert('${sector.termAlumnoAdded}')`],
    ['Cuota mensual (€)', sector.termCuota],
  ]);

  // 11. Textos — app/asistencias/page.tsx
  patchFile(path.join(demoDir, 'app/asistencias/page.tsx'), [
    ["{ id: 'infantil', nombre: 'Infantil', hora: '17:00-18:00', aforo: 20 }",
     `{ id: 'infantil', nombre: '${sector.clases[0].nombre}', hora: '${sector.clases[0].hora}', aforo: ${sector.clases[0].aforo} }`],
    ["{ id: 'adultos', nombre: 'Adultos', hora: '19:00-20:00', aforo: 25 }",
     `{ id: 'adultos', nombre: '${sector.clases[1].nombre}', hora: '${sector.clases[1].hora}', aforo: ${sector.clases[1].aforo} }`],
    ['/{clase.aforo} alumnos',
     `/{clase.aforo} ${sector.termAlumnos.toLowerCase()}`],
  ]);

  // 12. Textos — app/config/page.tsx
  patchFile(path.join(demoDir, 'app/config/page.tsx'), [
    ['Datos del dojo',   'Datos del negocio'],
    ['Nombre del dojo',  'Nombre del negocio'],
    ['familias con cuotas pendientes', sector.termReminder],
  ]);

  // 13. Textos — components/WhatsAppModal.tsx
  patchFile(path.join(demoDir, 'components/WhatsAppModal.tsx'), [
    ['Recordatorio de cuota', 'Recordatorio de pago'],
    ["|| 'Tutor'", `|| '${sector.termContacto}'`],
  ]);

  // 14. Datos fake
  const datos  = sector.datos();
  const jsonStr = JSON.stringify(datos, null, 2);
  fs.writeFileSync(path.join(demoDir, 'data/alumnos.json'), jsonStr, 'utf8');
  const appJson = path.join(demoDir, 'app/alumnos.json');
  if (fs.existsSync(appJson)) fs.writeFileSync(appJson, jsonStr, 'utf8');
  console.log(`  ✓ Datos generados (${datos.length} ${sector.termAlumnos.toLowerCase()})`);

  // 15. package.json — nombre del proyecto
  patchFile(path.join(demoDir, 'package.json'), [
    ['"name": "karate-lagos-demo"', `"name": "${slug}-demo"`],
  ]);

  // 16. Git
  console.log('\n⚙️   Configurando Git...');
  const gitOpts = { cwd: demoDir };
  tryExec('git init', gitOpts);
  tryExec('git add .', gitOpts);
  tryExec(`git commit -m "Demo: ${nombre} (${sector.label})"`, gitOpts);
  console.log('  ✓ Repositorio Git inicializado y commiteado');

  rl.close();

  // 17. Leer tokens
  const repoName    = `${slug}-demo`;
  const githubToken = loadEnvVar('GITHUB_TOKEN');
  const vercelToken = loadEnvVar('VERCEL_TOKEN');
  let   githubUrl   = null;
  let   ghUser      = null;
  let   repoId      = null;
  let   deployUrl   = null;

  // 18. GitHub
  console.log('\n⚙️   Publicando en GitHub...');

  // Opción A: gh CLI (si no hay token pero sí gh instalado)
  if (!githubToken && tryExec('gh --version')) {
    try {
      ghUser = execSync('gh api user -q .login', { encoding: 'utf8', stdio: 'pipe' }).trim();
      execSync(
        `gh repo create ${repoName} --public --source=. --remote=origin --push`,
        { cwd: demoDir, stdio: 'pipe' },
      );
      githubUrl = `https://github.com/${ghUser}/${repoName}`;
      // Obtener repoId numérico para Vercel (repo público, sin auth)
      const meta = await fetch(`https://api.github.com/repos/${ghUser}/${repoName}`,
        { headers: { 'User-Agent': 'demo-generator' } });
      if (meta.ok) repoId = (await meta.json()).id;
      console.log(`  ✓ Repo: ${githubUrl}`);
    } catch (err) {
      console.log(`  ⚠  gh CLI falló: ${err.message?.split('\n')[0]}`);
    }
  }

  // Opción B: GitHub REST API con GITHUB_TOKEN
  if (!githubUrl && githubToken) {
    try {
      const repo = await githubPost('user/repos', githubToken, {
        name: repoName, private: false, auto_init: false,
        description: `Demo: ${nombre}`,
      });
      ghUser    = repo.owner.login;
      githubUrl = repo.html_url;
      repoId    = repo.id;

      // Push con token en la URL (no queda en stdout ni en historial)
      const authRemote = `https://${githubToken}@github.com/${ghUser}/${repoName}.git`;
      execSync(`git remote add origin "${authRemote}"`, { cwd: demoDir, stdio: 'pipe' });
      execSync('git push -u origin HEAD:main',          { cwd: demoDir, stdio: 'pipe' });
      // Sustituir remote con URL pública (elimina el token de .git/config)
      execSync(
        `git remote set-url origin "https://github.com/${ghUser}/${repoName}.git"`,
        { cwd: demoDir, stdio: 'pipe' },
      );
      console.log(`  ✓ Repo: ${githubUrl}`);
    } catch (err) {
      console.log(`  ⚠  GitHub API falló: ${err.message}`);
    }
  }

  if (!githubUrl) {
    showMissingTokens({ repoName, slug, githubToken, vercelToken });
  }

  // 19. Vercel (sólo si GitHub OK y tenemos repoId numérico)
  if (githubUrl && repoId) {
    if (vercelToken) {
      console.log('\n⚙️   Desplegando en Vercel...');
      try {
        const sha = execSync('git rev-parse HEAD',
          { cwd: demoDir, encoding: 'utf8', stdio: 'pipe' }).trim();
        deployUrl = await deployToVercel({ repoName, ghUser, repoId, sha, token: vercelToken });
        console.log(`  ✓ Deploy listo: ${deployUrl}`);
      } catch (err) {
        console.log(`  ⚠  Vercel falló: ${err.message}`);
        if (/access|permission|install|github/i.test(err.message)) {
          console.log('     → Instala la GitHub App de Vercel: https://github.com/apps/vercel');
        }
        console.log(`     → Import manual: https://vercel.com/new → "${repoName}"`);
      }
    } else {
      console.log('\n  ℹ  VERCEL_TOKEN no encontrado → deploy manual');
      console.log(`     → Genera token: https://vercel.com/account/tokens`);
      console.log(`     → Añade VERCEL_TOKEN=... al .env y vuelve a ejecutar`);
      console.log(`     → O importa ya: https://vercel.com/new → "${repoName}"`);
    }
  }

  // 20. Output final
  printFinalOutput({ slug, repoName, githubUrl, deployUrl });
}

// ── Helpers para GitHub / Vercel ──────────────────────────────────────────────

function loadEnvVar(name) {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return null;
  try {
    const m = fs.readFileSync(envPath, 'utf8').match(new RegExp(`^${name}=(.+)$`, 'm'));
    return m ? m[1].trim().replace(/^['"]|['"]$/g, '') : null;
  } catch { return null; }
}

async function githubPost(endpoint, token, body) {
  const res = await fetch(`https://api.github.com/${endpoint}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      'User-Agent': 'demo-generator',
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `GitHub HTTP ${res.status}`);
  }
  return res.json();
}

async function deployToVercel({ repoName, ghUser, repoId, sha, token }) {
  const headers = { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' };

  // 1. Crear proyecto vinculado al repo de GitHub
  const projRes = await fetch('https://api.vercel.com/v10/projects', {
    method: 'POST', headers,
    body: JSON.stringify({
      name: repoName,
      framework: 'nextjs',
      gitRepository: { repo: `${ghUser}/${repoName}`, type: 'github' },
    }),
  });
  if (!projRes.ok && projRes.status !== 409) {
    const e = await projRes.json().catch(() => ({}));
    throw new Error(e.error?.message || e.message || `Proyecto: HTTP ${projRes.status}`);
  }

  // 2. Crear deployment desde el commit concreto
  const depRes = await fetch('https://api.vercel.com/v13/deployments', {
    method: 'POST', headers,
    body: JSON.stringify({
      name: repoName,
      target: 'production',
      gitSource: { type: 'github', repoId: String(repoId), ref: 'main', sha },
    }),
  });
  if (!depRes.ok) {
    const e = await depRes.json().catch(() => ({}));
    throw new Error(e.error?.message || e.message || `Deploy: HTTP ${depRes.status}`);
  }
  const dep = await depRes.json();

  // 3. Esperar hasta que el build termine
  return pollDeployment(dep.id, token);
}

async function pollDeployment(id, token) {
  const TIMEOUT = 3 * 60 * 1000;
  const start   = Date.now();
  process.stdout.write('  ⏳ Compilando en Vercel');

  while (Date.now() - start < TIMEOUT) {
    await new Promise(r => setTimeout(r, 4000));
    process.stdout.write('.');

    const res = await fetch(`https://api.vercel.com/v13/deployments/${id}`,
      { headers: { 'Authorization': `Bearer ${token}` } });
    if (!res.ok) continue;

    const d = await res.json();
    if (d.readyState === 'READY') {
      process.stdout.write(' ✓\n');
      return `https://${d.url}`;
    }
    if (['ERROR', 'CANCELED'].includes(d.readyState)) {
      process.stdout.write(` ✗ (${d.readyState})\n`);
      throw new Error(`Build falló con estado: ${d.readyState}`);
    }
  }
  process.stdout.write(' timeout\n');
  throw new Error('Timeout esperando el deploy (3 min)');
}

function showMissingTokens({ repoName, slug }) {
  console.log(`
  ┌──────────────────────────────────────────────────────────────┐
  │  ⚠  Añade estos tokens a .env para automatizar el deploy    │
  │                                                              │
  │  GITHUB_TOKEN=ghp_...   → github.com/settings/tokens        │
  │                            Scope: repo                       │
  │                                                              │
  │  VERCEL_TOKEN=...        → vercel.com/account/tokens         │
  └──────────────────────────────────────────────────────────────┘

  Pasos manuales (mientras tanto):
    1. github.com/new  →  nombre: ${repoName}  (público)
    2. cd demos/${slug}
       git remote add origin https://github.com/TU_USUARIO/${repoName}.git
       git push -u origin main
    3. vercel.com/new  →  importar "${repoName}"
`);
}

function printFinalOutput({ slug, repoName, githubUrl, deployUrl }) {
  const check = '✓';
  const cross  = '○';
  const items  = [
    `  ${check} Demo creada:   demos/${slug}`,
    githubUrl
      ? `  ${check} Repo GitHub:   ${githubUrl}`
      : `  ${cross} GitHub:        pendiente (ver instrucciones arriba)`,
    deployUrl
      ? `  ${check} Desplegado:    ${deployUrl}`
      : `  ${cross} Vercel:        importar en vercel.com/new`,
    `  🔗 URL prevista:  https://${repoName}.vercel.app`,
  ];

  console.log('\n' + items.join('\n') + '\n');

  if (!deployUrl) {
    console.log('Probar localmente:');
    console.log(`  cd demos/${slug} && npm install && npm run dev\n`);
  }
}

main().catch(err => {
  console.error('\n❌ Error:', err.message);
  process.exit(1);
});
