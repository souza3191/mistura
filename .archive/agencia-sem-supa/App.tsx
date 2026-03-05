import React from 'react';
import type { Session } from '@supabase/supabase-js';
import Workspace from './components/Workspace';

// Sessão de usuário "mockada" para contornar o login, já que o Supabase está desativado.
const mockSession: Session = {
  access_token: 'mock-token',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: Date.now() + 3600 * 1000,
  refresh_token: 'mock-refresh-token',
  user: {
    id: 'mock-user-id',
    app_metadata: {},
    user_metadata: {},
    aud: 'authenticated',
    created_at: new Date().toISOString(),
  },
};


const App: React.FC = () => {

  // A lógica de sessão e autenticação foi removida para desativar o Supabase.
  // Renderiza o Workspace diretamente com a sessão mockada.
  return (
    <div className="bg-slate-900 min-h-screen">
        <Workspace key={mockSession.user.id} session={mockSession} />
    </div>
  );
};

export default App;