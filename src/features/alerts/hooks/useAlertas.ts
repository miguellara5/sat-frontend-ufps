import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { alertasService } from '../services/alertasService';
import type { FiltrosAlertas } from '../types';

export const useAlertas = (filtros: FiltrosAlertas) => {
  return useQuery({
    queryKey: ['alertas', filtros],
    queryFn: () => alertasService.getAlertas(filtros).then(res => res.data),
  });
};

export const useAlerta = (codigo: string) => {
  return useQuery({
    queryKey: ['alerta', codigo],
    queryFn: () => alertasService.getAlertaByCodigo(codigo).then(res => res.data),
    enabled: !!codigo,
  });
};

export const useActualizarEstadoRiesgo = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, nuevoEstado }: { id: string; nuevoEstado: string }) =>
      alertasService.updateEstadoRiesgo(id, nuevoEstado),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alertas'] });
    },
  });
};
