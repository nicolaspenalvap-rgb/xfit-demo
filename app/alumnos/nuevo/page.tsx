'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { addAlumno } from '@/lib/storage';

const cinturones = ['blanco', 'amarillo', 'naranja', 'verde', 'azul', 'marrón', 'negro'];

export default function NuevoAlumnoPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    apellidos: '',
    fechaNacimiento: '',
    cinturon: 'blanco',
    cuotaMensual: '45',
    tutorNombre: '',
    tutorTelefono: '',
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nombre.trim() || !formData.apellidos.trim()) {
      alert('El nombre y apellidos son obligatorios');
      return;
    }

    if (!formData.fechaNacimiento) {
      alert('La fecha de nacimiento es obligatoria');
      return;
    }

    setLoading(true);
    try {
      addAlumno({
        nombre: formData.nombre,
        apellidos: formData.apellidos,
        fechaNacimiento: formData.fechaNacimiento,
        cinturon: formData.cinturon,
        cuotaMensual: parseFloat(formData.cuotaMensual),
        tutor: formData.tutorNombre ? {
          nombre: formData.tutorNombre,
          telefono: formData.tutorTelefono,
        } : null,
      });

      alert('Alumno añadido');
      router.push('/alumnos');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center">
          <Link href="/alumnos" className="text-[#B23A48] text-2xl mr-3 hover:opacity-75">
            ←
          </Link>
          <h1 className="text-2xl font-bold text-black">Nuevo alumno</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-4 pb-24">
        <div className="space-y-4">
          <div>
            <label className="block text-base font-bold text-black mb-2">
              Nombre *
            </label>
            <input
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              required
              className="w-full p-3 border-2 border-black rounded-lg text-black text-base font-bold bg-white"
            />
          </div>

          <div>
            <label className="block text-base font-bold text-black mb-2">
              Apellidos *
            </label>
            <input
              type="text"
              name="apellidos"
              value={formData.apellidos}
              onChange={handleChange}
              required
              className="w-full p-3 border-2 border-black rounded-lg text-black text-base font-bold bg-white"
            />
          </div>

          <div>
            <label className="block text-base font-bold text-black mb-2">
              Fecha de nacimiento *
            </label>
            <input
              type="date"
              name="fechaNacimiento"
              value={formData.fechaNacimiento}
              onChange={handleChange}
              required
              className="w-full p-3 border-2 border-black rounded-lg text-black text-base font-bold bg-white"
            />
          </div>

          <div>
            <label className="block text-base font-bold text-black mb-2">
              Cinturón
            </label>
            <select
              name="cinturon"
              value={formData.cinturon}
              onChange={handleChange}
              className="w-full p-3 border-2 border-black rounded-lg text-black text-base font-bold bg-white"
            >
              {cinturones.map((cin) => (
                <option key={cin} value={cin}>
                  {cin.charAt(0).toUpperCase() + cin.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-base font-bold text-black mb-2">
              Cuota mensual (€)
            </label>
            <input
              type="number"
              name="cuotaMensual"
              value={formData.cuotaMensual}
              onChange={handleChange}
              className="w-full p-3 border-2 border-black rounded-lg text-black text-base font-bold bg-white"
              step="0.01"
              min="0"
            />
          </div>

          <div>
            <label className="block text-base font-bold text-black mb-2">
              Nombre del tutor
            </label>
            <input
              type="text"
              name="tutorNombre"
              value={formData.tutorNombre}
              onChange={handleChange}
              className="w-full p-3 border-2 border-black rounded-lg text-black text-base font-bold bg-white"
            />
          </div>

          <div>
            <label className="block text-base font-bold text-black mb-2">
              Teléfono del tutor
            </label>
            <input
              type="tel"
              name="tutorTelefono"
              value={formData.tutorTelefono}
              onChange={handleChange}
              className="w-full p-3 border-2 border-black rounded-lg text-black text-base font-bold bg-white"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="fixed bottom-0 left-0 right-0 h-16 bg-[#B23A48] text-white text-lg font-bold hover:bg-[#a02d3c] disabled:opacity-50 transition"
        >
          {loading ? 'Guardando...' : 'Dar de alta'}
        </button>
      </form>
    </div>
  );
}
