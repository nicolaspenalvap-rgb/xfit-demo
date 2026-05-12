'use client';

import { useState, useEffect } from 'react';
import { getAlumnos } from '@/lib/storage';

interface Asistencia {
  infantil: number[];
  adultos: number[];
}

const CLASES = [
  { id: 'infantil', nombre: 'Infantil', hora: '17:00-18:00', aforo: 20 },
  { id: 'adultos', nombre: 'Adultos', hora: '19:00-20:00', aforo: 25 },
];

function getAsistenciaKey(fecha: string): string {
  return `asistencias_${fecha}`;
}

function getAsistencias(fecha: string): Asistencia {
  if (typeof window === 'undefined') return { infantil: [], adultos: [] };

  try {
    const stored = localStorage.getItem(getAsistenciaKey(fecha));
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Error al leer asistencias:', e);
  }

  return { infantil: [], adultos: [] };
}

function saveAsistencias(fecha: string, asistencias: Asistencia): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(getAsistenciaKey(fecha), JSON.stringify(asistencias));
  } catch (e) {
    console.error('Error al guardar asistencias:', e);
  }
}

export default function AsistenciasPage() {
  const alumnos = getAlumnos();
  const hoy = new Date().toISOString().split('T')[0];
  const [fecha, setFecha] = useState(hoy);
  const [asistencias, setAsistencias] = useState<Asistencia>({ infantil: [], adultos: [] });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const datos = getAsistencias(fecha);
    setAsistencias(datos);
    setIsLoaded(true);
  }, [fecha]);

  const toggleAsistencia = (claseId: string, alumnoId: number) => {
    const nuevasAsistencias = { ...asistencias };
    const lista = nuevasAsistencias[claseId as keyof Asistencia];

    if (lista.includes(alumnoId)) {
      nuevasAsistencias[claseId as keyof Asistencia] = lista.filter(
        (id) => id !== alumnoId,
      );
    } else {
      nuevasAsistencias[claseId as keyof Asistencia] = [...lista, alumnoId];
    }

    setAsistencias(nuevasAsistencias);
    saveAsistencias(fecha, nuevasAsistencias);
  };

  if (!isLoaded) return <div className="p-4">Cargando...</div>;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6">
      <h1 className="text-2xl font-bold text-black mb-4">Asistencias</h1>

      <div className="mb-6">
        <label className="block text-lg font-bold text-black mb-2">
          Fecha
        </label>
        <input
          type="date"
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
          className="w-full p-4 border-2 border-black rounded-lg text-black text-lg font-bold bg-white"
        />
      </div>

      <div className="space-y-4">
        {CLASES.map((clase) => {
          const asistentes =
            asistencias[clase.id as keyof Asistencia]?.length || 0;
          const alumnosDeClase = alumnos.slice(0, 10);

          return (
            <div key={clase.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              {/* Header de la clase */}
              <div className="bg-gradient-to-r from-[#B23A48] to-[#a02d3c] p-4 text-white">
                <h2 className="text-xl font-bold text-white">{clase.nombre}</h2>
                <p className="text-base font-medium text-red-100">
                  {clase.hora} · {asistentes}/{clase.aforo} alumnos
                </p>
              </div>

              {/* Lista de alumnos */}
              <div className="divide-y">
                {alumnosDeClase.map((alumno) => {
                  const asiste = asistencias[clase.id as keyof Asistencia]?.includes(
                    alumno.id,
                  );

                  return (
                    <div
                      key={alumno.id}
                      className="flex items-center gap-3 p-3 hover:bg-gray-50"
                    >
                      <input
                        type="checkbox"
                        checked={asiste || false}
                        onChange={() =>
                          toggleAsistencia(clase.id, alumno.id)
                        }
                        className="w-6 h-6 rounded border-gray-300 text-[#B23A48] focus:ring-[#B23A48]"
                      />
                      <div className="flex-1">
                        <p className="text-base font-semibold text-black">
                          {alumno.nombre} {alumno.apellidos}
                        </p>
                        <p className="text-base font-semibold text-black">{alumno.cinturon}</p>
                      </div>
                      {asiste && (
                        <span className="text-base font-bold px-2 py-1 bg-green-100 text-green-700 rounded">
                          ✓
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
