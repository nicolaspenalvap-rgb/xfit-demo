'use client';

import { useState } from 'react';
import { getMensajeWhatsApp } from '@/lib/storage';

interface WhatsAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  alumnoPendiente: {
    nombre: string;
    cuota: number;
    tutor: { nombre: string; telefono: string } | null;
  } | null;
}

export default function WhatsAppModal({
  isOpen,
  onClose,
  alumnoPendiente,
}: WhatsAppModalProps) {
  const [showToast, setShowToast] = useState(false);

  if (!isOpen || !alumnoPendiente) return null;

  const mensaje = getMensajeWhatsApp();

  const handleEnviar = () => {
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
      onClose();
    }, 2000);
  };

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-green-600 to-green-700 p-4 text-white">
            <h2 className="text-xl font-bold text-white">Recordatorio de pago</h2>
            <p className="text-base font-medium text-green-100">
              WhatsApp a {alumnoPendiente.tutor?.nombre || 'Tutor'}
            </p>
          </div>

          {/* Contenido - Burbuja WhatsApp */}
          <div className="p-6 bg-gray-50">
            <div className="flex justify-end mb-4">
              <div className="bg-[#DCF8C6] text-black p-3 rounded-2xl rounded-tr-none max-w-xs shadow-sm">
                <p className="text-base font-semibold leading-relaxed">{mensaje}</p>
              </div>
            </div>
          </div>

          {/* Botones */}
          <div className="flex gap-3 p-4 border-t border-gray-200">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-gray-200 text-black rounded-lg text-base font-bold hover:bg-gray-300 transition"
            >
              Cerrar
            </button>
            <button
              onClick={handleEnviar}
              className="flex-1 px-4 py-3 bg-[#25D366] text-white rounded-lg text-base font-bold hover:bg-[#1fa855] transition"
            >
              Enviar
            </button>
          </div>
        </div>
      </div>

      {/* Toast */}
      {showToast && (
        <div className="fixed bottom-24 left-4 right-4 bg-green-600 text-white p-3 rounded-lg shadow-lg z-50 flex items-center justify-center gap-2">
          <span className="text-xl">✓</span>
          <span className="font-bold">Recordatorio enviado</span>
        </div>
      )}
    </>
  );
}
