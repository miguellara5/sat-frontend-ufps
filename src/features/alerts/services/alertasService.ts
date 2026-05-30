import { alertsApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import type { Alerta, FiltrosAlertas } from '../types/index';
import { nivelRiesgoFromCodigo } from '../utils/nivelRiesgo';
import mockData from '../mocks/alertas.json';

export const alertasService = {
  getAlertas: async (filtros?: FiltrosAlertas) => {
    try {
      const response = await alertsApi.get<Alerta[]>(API_ENDPOINTS.alerts.ac012Legacy);
      let data = response.data;

      // Filtrado en cliente ya que el backend retorna la lista completa
      if (filtros) {
        if (filtros.programa) {
          data = data.filter(a => a.programa?.toLowerCase().includes(filtros.programa!.toLowerCase()) ?? false);
        }
        if (filtros.busqueda) {
          const search = filtros.busqueda.toLowerCase();
          data = data.filter(a => 
            a.primerNombre.toLowerCase().includes(search) || 
            a.primerApellido.toLowerCase().includes(search) ||
            a.codigo.includes(search) ||
            (a.programa?.toLowerCase().includes(search) ?? false)
          );
        }
        if (filtros.nivelRiesgo) {
          data = data.filter(a => nivelRiesgoFromCodigo(a.codigo) === filtros.nivelRiesgo);
        }
      }

      return { data };
    } catch (error) {
      console.warn('API connection failed, falling back to mock data', error);
      const data = (mockData as unknown) as Alerta[];
      return { data };
    }
  },
  
  getAlertaByCodigo: async (codigo: string) => {
    try {
      const response = await alertsApi.get<Alerta[]>(API_ENDPOINTS.alerts.ac012Legacy);
      const alerta = response.data.find(a => a.codigo === codigo);
      if (!alerta) throw new Error('Estudiante no encontrado en riesgo AC012');
      return { data: alerta };
    } catch (error) {
      const list = (mockData as unknown) as Alerta[];
      const alerta = list.find(a => a.codigo === codigo);
      if (!alerta) throw error;
      return { data: alerta };
    }
  },

  updateEstadoRiesgo: (id: string, nuevoEstado: string) => {
    console.warn('Backend updateEstadoRiesgo not implemented in contract for alerts-service');
    return Promise.resolve({ data: { id, nuevoEstado } });
  }
};
