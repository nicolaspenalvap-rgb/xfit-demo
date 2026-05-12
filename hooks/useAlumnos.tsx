import { useState, useEffect } from 'react';
import alumnosInitial from '@/data/alumnos.json';

interface Alumno {
  id: number;
  nombre: string;
  apellidos: string;
  fechaNacimiento: string;
  cinturon: string;
  cuotaMensual: number;
  tutor: { nombre: string; telefono: string } | null;
  estadoPago: 'pagado' | 'pendiente';
  diasPendiente?: number;
}

const STORAGE_KEY = 'alumnos_karate';

export function useAlumnos() {
  const [alumnos, setAlumnos] = useState<Alumno[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Cargar datos al montar
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setAlumnos(JSON.parse(stored));
      } catch (e) {
        console.error('Error al cargar alumnos:', e);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(alumnosInitial));
        setAlumnos(alumnosInitial as Alumno[]);
      }
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(alumnosInitial));
      setAlumnos(alumnosInitial as Alumno[]);
    }
    setIsLoaded(true);
  }, []);

  // Guardar en localStorage cada vez que cambian los alumnos
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(alumnos));
    }
  }, [alumnos, isLoaded]);

  const addAlumno = (nuevoAlumno: Omit<Alumno, 'id' | 'estadoPago'>) => {
    const id = Math.max(...alumnos.map(a => a.id), 0) + 1;
    const alumno: Alumno = {
      ...nuevoAlumno,
      id,
      estadoPago: 'pendiente',
    };
    setAlumnos([...alumnos, alumno]);
    return alumno;
  };

  const updateAlumnoEstadoPago = (id: number, estado: 'pagado' | 'pendiente') => {
    setAlumnos(alumnos.map(a =>
      a.id === id ? { ...a, estadoPago: estado } : a
    ));
  };

  const deleteAlumno = (id: number) => {
    setAlumnos(alumnos.filter(a => a.id !== id));
  };

  return {
    alumnos,
    isLoaded,
    addAlumno,
    updateAlumnoEstadoPago,
    deleteAlumno,
  };
}
