import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import Overview from '@/pages/Overview';
import Inspection from '@/pages/Inspection';
import Templates from '@/pages/Templates';
import Rectification from '@/pages/Rectification';
import Compliance from '@/pages/Compliance';
import Reports from '@/pages/Reports';

export default function AppRouter() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/overview" replace />} />
          <Route path="/overview" element={<Overview />} />
          <Route path="/inspection" element={<Inspection />} />
          <Route path="/inspection/:id" element={<Inspection />} />
          <Route path="/templates" element={<Templates />} />
          <Route path="/templates/:id" element={<Templates />} />
          <Route path="/rectification" element={<Rectification />} />
          <Route path="/rectification/:id" element={<Rectification />} />
          <Route path="/compliance" element={<Compliance />} />
          <Route path="/reports" element={<Reports />} />
        </Routes>
      </Layout>
    </Router>
  );
}
