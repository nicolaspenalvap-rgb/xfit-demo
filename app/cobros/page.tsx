'use client';

import { useState, useEffect } from 'react';
import { getAlumnos, updateAlumno, type Alumno } from '@/lib/storage';
import WhatsAppModal from '@/components/WhatsAppModal';

export default function CobrosPage() {
  const [alumnos, setAlumnos] = useState<Alumno[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [reseñasOpen, setReseñasOpen] = useState(false);
  const [reseñasToast, setReseñasToast] = useState(false);

  useEffect(() => {
    const datos = getAlumnos();
    setAlumnos(datos);
    setIsLoaded(true);
  }, []);

  const alumnosPendientes = alumnos.filter(a => a.estadoPago === 'pendiente');
  const primerAlumnoPendiente = alumnosPendientes[0];
  const cobrado = alumnos.filter(a => a.estadoPago === 'pagado').reduce((sum, a) => sum + a.cuotaMensual, 0);
  const pendiente = alumnosPendientes.reduce((sum, a) => sum + a.cuotaMensual, 0);
  const numPendientes = alumnosPendientes.length;

  const marcarPagado = (id: number) => {
    const alumnoActualizado = updateAlumno(id, { estadoPago: 'pagado' });
    if (alumnoActualizado) {
      setAlumnos(alumnos.map(a => (a.id === id ? alumnoActualizado : a)));
    }
  };

  const handleEnviarReseñas = () => {
    setReseñasOpen(false);
    setReseñasToast(true);
    setTimeout(() => setReseñasToast(false), 3000);
  };

  return (
    <div className="p-4">
      {!isLoaded ? (
        <div>Cargando...</div>
      ) : (
        <>
          <h1 className="text-2xl font-bold text-black mb-4">Cobros Mayo 2026</h1>

      {/* Métricas */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-white p-4 rounded-lg border">
          <p className="text-base font-medium text-gray-700">Cobrado</p>
          <p className="text-3xl font-bold text-green-600">{cobrado}€</p>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <p className="text-base font-medium text-gray-700">Pendiente</p>
          <p className="text-3xl font-bold text-orange-600">{pendiente}€</p>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <p className="text-base font-medium text-gray-700">Avisos</p>
          <p className="text-3xl font-bold text-black">12</p>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <p className="text-base font-medium text-gray-700">Tiempo ahorrado</p>
          <p className="text-3xl font-bold text-[#B23A48]">4.5h</p>
        </div>
      </div>

      {/* Lista alumnos */}
      <div className="space-y-3">
        {alumnos.map(alumno => (
          <div key={alumno.id} className="bg-white p-4 rounded-lg border">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center font-bold text-black">
                {alumno.nombre[0]}{alumno.apellidos[0]}
              </div>
              <div className="flex-1">
                <p className="text-base font-semibold text-black">{alumno.nombre} {alumno.apellidos}</p>
                <p className="text-base font-semibold text-black">{alumno.cinturon} · {alumno.cuotaMensual}€</p>
              </div>
              <div>
                {alumno.estadoPago === 'pagado' ? (
                  <span className="text-base font-bold px-3 py-1 bg-green-100 text-green-700 rounded-full">
                    Pagado
                  </span>
                ) : (
                  <button
                    onClick={() => marcarPagado(alumno.id)}
                    className="text-base font-bold px-4 py-2 bg-green-500 text-white rounded-lg"
                  >
                    Marcar pagado
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Botón flotante reseñas */}
      <button
        onClick={() => setReseñasOpen(true)}
        className="fixed bottom-40 right-4 w-12 h-12 bg-yellow-400 text-white rounded-full shadow-lg flex items-center justify-center text-xl hover:bg-yellow-500 transition"
      >
        ⭐
      </button>

      {/* Botón flotante WhatsApp */}
      {numPendientes > 0 && (
        <button
          onClick={() => setModalOpen(true)}
          className="fixed bottom-24 right-4 w-14 h-14 bg-[#B23A48] text-white rounded-full shadow-lg flex items-center justify-center text-2xl hover:bg-[#a02d3c] transition"
        >
          💬
          <span className="absolute -top-1 -right-1 w-6 h-6 bg-red-600 text-white text-xs rounded-full flex items-center justify-center">
            {numPendientes}
          </span>
        </button>
      )}

      {/* Modal reseñas */}
      {reseñasOpen && (
        <>
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setReseñasOpen(false)}
          />
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
              <div className="bg-yellow-400 p-4">
                <h2 className="text-xl font-bold text-black">Solicitar reseñas Google</h2>
              </div>
              <div className="p-6">
                <p className="text-base font-semibold text-black leading-relaxed">
                  Se enviará mensaje pidiendo valoración de 5⭐ a los {alumnos.length} alumnos que asistieron hoy
                </p>
              </div>
              <div className="flex gap-3 p-4 border-t border-gray-200">
                <button
                  onClick={() => setReseñasOpen(false)}
                  className="flex-1 px-4 py-3 bg-gray-200 text-black rounded-lg text-base font-bold hover:bg-gray-300 transition"
                >
                  Cerrar
                </button>
                <button
                  onClick={handleEnviarReseñas}
                  className="flex-1 px-4 py-3 bg-yellow-400 text-black rounded-lg text-base font-bold hover:bg-yellow-500 transition"
                >
                  Enviar solicitud
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Modal WhatsApp */}
      <WhatsAppModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        alumnoPendiente={
          primerAlumnoPendiente
            ? {
                nombre: primerAlumnoPendiente.nombre,
                cuota: primerAlumnoPendiente.cuotaMensual,
                tutor: primerAlumnoPendiente.tutor,
              }
            : null
        }
      />

      {/* Toast reseñas */}
      {reseñasToast && (
        <div className="fixed bottom-24 left-4 right-4 bg-yellow-400 text-black p-3 rounded-lg shadow-lg z-50 flex items-center justify-center gap-2">
          <span className="text-xl">✓</span>
          <span className="font-bold">Solicitudes enviadas</span>
        </div>
      )}
        </>
      )}
    </div>
  );
}
