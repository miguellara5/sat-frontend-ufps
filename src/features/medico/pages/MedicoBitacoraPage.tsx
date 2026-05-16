import { useParams } from 'react-router-dom';
import { BienestarBitacoraPage } from '../../dashboard/components/BienestarBitacoraPage';

export default function MedicoBitacoraPage() {
  const { codigoEstudiante } = useParams<{ codigoEstudiante: string }>();
  return (
    <BienestarBitacoraPage
      codigoEstudiante={codigoEstudiante}
      backTo="/medico/casos"
    />
  );
}
