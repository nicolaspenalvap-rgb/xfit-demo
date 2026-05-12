'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getAlumnos, type Alumno } from '@/lib/storage';

const cinturonColors: Record<string, string> = {
  blanco:   'bg-gray-200 text-gray-800',
  amarillo: 'bg-yellow-200 text-yellow-800',
  naranja:  'bg-orange-200 text-orange-800',
  verde:    'bg-green-200 text-green-800',
  azul:     'bg-blue-200 text-blue-800',
  marrón:   'bg-amber-200 text-amber-800',
  negro:    'bg-gray-800 text-white',
};

function getInitials(nombre: string, apellidos: string): string {
  return (nombre[0] + apellidos[0]).toUpperCase();
}

export default function AlumnosPage() {
  const [alumnos, setAlumnos] = useState<Alumno[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const datos = getAlumnos();
    setAlumnos(datos);
    setIsLoaded(true);
  }, []);

  if (!isLoaded) return <div className="p-4">Cargando...</div>;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-black">Alumnos</h1>
        <Link
          href="/alumnos/nuevo"
          className="bg-[#B23A48] text-white rounded-full w-12 h-12 flex items-center justify-center text-2xl hover:bg-[#a02d3c] transition"
        >
          +
        </Link>
      </div>

      <div className="space-y-3">
        {alumnos.map((alumno) => (
          <div key={alumno.id} className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 bg-[#B23A48] text-white rounded-full flex items-center justify-center font-bold text-sm shrink-0">
                {getInitials(alumno.nombre, alumno.apellidos)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-base font-semibold text-black">
                    {alumno.nombre} {alumno.apellidos}
                  </h3>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium whitespace-nowrap ${
                      cinturonColors[alumno.cinturon] || 'bg-gray-200 text-gray-800'
                    }`}
                  >
                    {alumno.cinturon}
                  </span>
                </div>
                <p className="text-base font-semibold text-black">{alumno.cuotaMensual}€/mes</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
