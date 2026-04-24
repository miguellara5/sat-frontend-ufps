import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { seguimientoService } from '../services/seguimientoService';
import type { RegistrarSeguimientoRequest } from '../types';

export const useSeguimientos = (codigoEstudiante?: string) => {
  return useQuery({
    queryKey: ['seguimientos', codigoEstudiante],
    queryFn: () => {
      if (codigoEstudiante) {
        return seguimientoService.getByEstudiante(codigoEstudiante).then(res => res.data);
      }
      return seguimientoService.getTodos().then(res => res.data);
    },
    enabled: !!codigoEstudiante || codigoEstudiante === undefined,
  });
};

export const useCrearSeguimiento = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: RegistrarSeguimientoRequest) => 
      seguimientoService.crear(data).then(res => res.data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['seguimientos', variables.codigoEstudiante] });
    },
  });
};
