import { useState } from 'react';
import type { Rol } from '../types';
import { RoleSelectorStep }    from '../components/RoleSelectorStep';
import { EstudianteLoginForm } from '../components/EstudianteLoginForm';
import { PersonalLoginForm }   from '../components/PersonalLoginForm';

export const LoginPage = () => {
  const [rol, setRol] = useState<Rol | null>(null);

  if (rol === 'estudiante') return <EstudianteLoginForm onBack={() => setRol(null)} />;
  if (rol === 'personal')   return <PersonalLoginForm   onBack={() => setRol(null)} />;

  return <RoleSelectorStep onSelect={setRol} />;
};

export default LoginPage;
