'use client';

import { useState, useEffect } from 'react';
import { getConfig, saveConfig, type Config } from '@/lib/storage';

export default function ConfigPage() {
  const [config, setConfig] = useState<Config>({
    dojoNombre: '',
    dojoBizum: '',
    dojoDireccion: '',
    mensajeWhatsApp: '',
  });
  const [isLoaded, setIsLoaded] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const configuracion = getConfig();
    setConfig(configuracion);
    setIsLoaded(true);
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setConfig((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    setIsSaving(true);
    try {
      saveConfig(config);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  if (!isLoaded) return <div className="p-4">Cargando...</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="p-4">
        <h1 className="text-xl font-bold text-black mb-6">Configuración</h1>

        {/* Card Datos del negocio */}
        <div className="bg-white rounded-lg p-4 border border-gray-200 mb-4">
          <h2 className="text-lg font-bold text-black mb-4">
            Datos del negocio
          </h2>

          <div className="space-y-3">
            <div>
              <label className="block text-base font-bold text-black mb-2">
                Nombre del negocio
              </label>
              <input
                type="text"
                name="dojoNombre"
                value={config.dojoNombre}
                onChange={handleChange}
                className="w-full p-3 border-2 border-black rounded-lg text-black text-base font-bold bg-white"
              />
            </div>

            <div>
              <label className="block text-base font-bold text-black mb-2">
                Teléfono Bizum
              </label>
              <input
                type="tel"
                name="dojoBizum"
                value={config.dojoBizum}
                onChange={handleChange}
                className="w-full p-3 border-2 border-black rounded-lg text-black text-base font-bold bg-white"
              />
            </div>

            <div>
              <label className="block text-base font-bold text-black mb-2">
                Dirección
              </label>
              <input
                type="text"
                name="dojoDireccion"
                value={config.dojoDireccion}
                onChange={handleChange}
                className="w-full p-3 border-2 border-black rounded-lg text-black text-base font-bold bg-white"
              />
            </div>
          </div>
        </div>

        {/* Card Mensaje de recordatorio */}
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <h2 className="text-lg font-bold text-black mb-2">
            Mensaje de recordatorio
          </h2>
          <p className="text-base font-bold text-black mb-3">
            Este mensaje se enviará a las familias con cuotas pendientes
          </p>

          <textarea
            name="mensajeWhatsApp"
            value={config.mensajeWhatsApp}
            onChange={handleChange}
            rows={4}
            className="w-full p-3 border-2 border-black rounded-lg text-black text-base font-bold bg-white resize-none"
          />
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={isSaving}
        className="fixed bottom-0 left-0 right-0 h-16 bg-[#B23A48] text-white text-lg font-bold hover:bg-[#a02d3c] disabled:opacity-50 transition"
      >
        {isSaving ? 'Guardando...' : 'Guardar'}
      </button>

      {showToast && (
        <div className="fixed bottom-20 left-4 right-4 bg-green-600 text-white p-3 rounded-lg shadow-lg z-50 flex items-center justify-center gap-2">
          <span className="text-xl">✓</span>
          <span className="font-medium">Guardado</span>
        </div>
      )}
    </div>
  );
}
