import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainForm from './components/MainForm';
import RecordsArea from './components/RecordsArea';
import AdminArea from './components/AdminArea';
import QRScanner from './components/QRScanner';
import PasswordProtectedScanner from './components/PasswordProtectedScanner';
import RecordDetail from './components/RecordDetail';
import './index.css';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/" element={<MainForm />} />
          <Route path="/records" element={<RecordsArea />} />
          <Route path="/record/:id" element={<RecordDetail />} />
          <Route path="/admin" element={<AdminArea />} />
          <Route path="/scan/:id" element={<QRScanner />} />
          <Route path="/secure-scan/:id" element={<PasswordProtectedScanner />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;