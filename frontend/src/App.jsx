import { Routes, Route, Navigate } from 'react-router-dom';
import { DBProvider } from './utils/DBContext';
import Sidebar from './components/Sidebar';
import Dashboard    from './pages/Dashboard';
import Alerts       from './pages/Alerts';
import Transactions from './pages/Transactions';
import Rules        from './pages/Rules';
import Customers    from './pages/Customers';
import Checker      from './pages/Checker';
import Schema       from './pages/Schema';
import SQLConsole   from './pages/SQLConsole';

export default function App() {
  return (
    <DBProvider>
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar />
        <main style={{ marginLeft: 240, flex: 1, padding: 32, minHeight: '100vh' }}>
          <Routes>
            <Route path="/"              element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard"     element={<Dashboard />} />
            <Route path="/alerts"        element={<Alerts />} />
            <Route path="/transactions"  element={<Transactions />} />
            <Route path="/rules"         element={<Rules />} />
            <Route path="/customers"     element={<Customers />} />
            <Route path="/checker"       element={<Checker />} />
            <Route path="/schema"        element={<Schema />} />
            <Route path="/sql"           element={<SQLConsole />} />
          </Routes>
        </main>
      </div>
    </DBProvider>
  );
}
