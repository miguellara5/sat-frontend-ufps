import { useParams } from 'react-router-dom';
import { BienestarBitacoraPage } from '../components/BienestarBitacoraPage';

export default function PsicologoBitacoraPage() {
  const { codigoEstudiante } = useParams<{ codigoEstudiante: string }>();
  return (
    <BienestarBitacoraPage
      codigoEstudiante={codigoEstudiante}
      backTo="/psicologo/casos"
    />
  );
}
