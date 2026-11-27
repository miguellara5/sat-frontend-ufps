import { Alert } from '../../../components/ui/Alert';

interface DemoNoticeBannerProps {
  detail?: string;
}

export const DemoNoticeBanner = ({
  detail = 'Se muestran datos de demostración mientras el servicio o módulo se encuentra disponible.',
}: DemoNoticeBannerProps) => (
  <Alert
    variant="warning"
    title="Datos de demostración"
    message={detail}
  />
);

export default DemoNoticeBanner;
