import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Conversations from './pages/Conversations';
import BusinessInfo from './pages/BusinessInfo';
import Layout from './components/Layout';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');

  if (!token) {
    return <Login onLogin={(t) => { setToken(t); localStorage.setItem('token', t); }} />;
  }

  return (
    <BrowserRouter>
      <Layout onLogout={() => { setToken(''); localStorage.removeItem('token'); }}>
        <Routes>
          <Route path="/" element={<Conversations token={token} />} />
          <Route path="/business-info" element={<BusinessInfo token={token} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
