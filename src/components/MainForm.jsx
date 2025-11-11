import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, Mail, User, Package, FileText, Settings, MessageSquare } from 'lucide-react';
import { getBusinesses, addRecord } from '../utils/businessData';
import { generateQRCode } from '../utils/qrUtils';
import useAutoEmail from '../hooks/useAutoEmail';

const MainForm = () => {
  const navigate = useNavigate();
  const [businesses] = useState(getBusinesses());
  const [selectedBusiness, setSelectedBusiness] = useState('');
  const [selectedCollector, setSelectedCollector] = useState('');
  const [email, setEmail] = useState('');
  const [letters, setLetters] = useState('');
  const [packages, setPackages] = useState('');
  const [notes, setNotes] = useState('');
  const [existingCollectors, setExistingCollectors] = useState([]);
  const { autoSendEmail, emailStatus } = useAutoEmail();

  useEffect(() => {
    if (selectedBusiness) {
      const business = businesses.find(b => b.name === selectedBusiness);
      setEmail(business ? business.email : '');

      // Set available collectors from business data
      if (business && business.collectors && business.collectors.length > 0) {
        setExistingCollectors(business.collectors.map(collectorName => ({
          name: collectorName,
          photoId: business.photoId || null,
          isExisting: true
        })));
      } else {
        setExistingCollectors([]);
      }
      setSelectedCollector('');
    }
  }, [selectedBusiness, businesses]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBusiness || !selectedCollector || !letters || !packages) return;

    const record = {
      id: Date.now().toString(),
      business: selectedBusiness,
      email,
      collectors: [{ name: selectedCollector, photoId: existingCollectors.find(c => c.name === selectedCollector)?.photoId || null }],
      letters: parseInt(letters),
      packages: parseInt(packages),
      notes: notes || '',
      timestamp: new Date().toISOString(),
      signature: null
    };

    try {
      // Add record to storage
      addRecord(record);
      console.log('📝 Record created successfully:', record.id);

      // Automatically generate QR code
      console.log('🔄 Auto-generating QR code...');
      const qrCodeUrl = await generateQRCode(record.id);
      console.log('✅ QR code generated automatically:', qrCodeUrl ? 'Success' : 'Failed');

      // Auto-send email notification with QR code
      if (qrCodeUrl) {
        console.log('📧 Triggering auto-email with QR code...');
        await autoSendEmail(record, { includeQR: true, qrCodeUrl });
        console.log('✅ Auto-email sent successfully');
      }

      // Navigate to records page
      navigate('/records');

    } catch (error) {
      console.error('❌ Error in form submission:', error);
      // Still navigate even if QR/email fails, but show warning
      alert('Record saved, but there was an issue generating QR code or sending email.');
      navigate('/records');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-8 mb-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <Building2 className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">QR Business Tracker</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="form-label">
                <Building2 className="w-4 h-4 inline mr-2" />
                Business Name
              </label>
              <select
                value={selectedBusiness}
                onChange={(e) => setSelectedBusiness(e.target.value)}
                className="form-input"
                required
              >
                <option value="">Select a business</option>
                {businesses.map(business => (
                  <option key={business.name} value={business.name}>
                    {business.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label">
                <Mail className="w-4 h-4 inline mr-2" />
                Email Address
              </label>
              <input
                type="email"
                value={email}
                className="form-input bg-gray-50"
                readOnly
              />
            </div>

            {/* Display existing collectors for selected business */}
            {existingCollectors.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Existing Collectors for {selectedBusiness}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {existingCollectors.map((collector, index) => (
                    <motion.div
                      key={`existing-${index}`}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center"
                    >
                      <div className="mb-3">
                        {collector.photoId ? (
                          <img
                            src={collector.photoId}
                            alt={`${collector.name} ID`}
                            className="w-20 h-20 rounded-full mx-auto object-cover border-2 border-blue-300"
                          />
                        ) : (
                          <div className="w-20 h-20 rounded-full mx-auto bg-blue-200 flex items-center justify-center border-2 border-blue-300">
                            <User className="w-8 h-8 text-blue-600" />
                          </div>
                        )}
                      </div>
                      <p className="font-medium text-blue-800">{collector.name}</p>
                      <p className="text-xs text-blue-600 mt-1">Registered Collector</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Collector Selection */}
            <div>
              <label className="form-label">
                <User className="w-4 h-4 inline mr-2" />
                Select Collector
              </label>
              <select
                value={selectedCollector}
                onChange={(e) => setSelectedCollector(e.target.value)}
                className="form-input"
                required
                disabled={!selectedBusiness || existingCollectors.length === 0}
              >
                <option value="">
                  {!selectedBusiness
                    ? "Select a business first"
                    : existingCollectors.length === 0
                    ? "No collectors available - add in Admin Area"
                    : "Select a collector"
                  }
                </option>
                {existingCollectors.map((collector, index) => (
                  <option key={index} value={collector.name}>
                    {collector.name}
                  </option>
                ))}
              </select>
              {!selectedBusiness && (
                <p className="text-sm text-gray-500 mt-1">
                  Please select a business to see available collectors
                </p>
              )}
              {selectedBusiness && existingCollectors.length === 0 && (
                <p className="text-sm text-amber-600 mt-1">
                  No collectors found for this business. Add collectors in the Admin Area.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">
                  <FileText className="w-4 h-4 inline mr-2" />
                  Number of Letters
                </label>
                <input
                  type="number"
                  value={letters}
                  onChange={(e) => setLetters(e.target.value)}
                  className="form-input"
                  min="0"
                  required
                />
              </div>

              <div>
                <label className="form-label">
                  <Package className="w-4 h-4 inline mr-2" />
                  Number of Packages
                </label>
                <input
                  type="number"
                  value={packages}
                  onChange={(e) => setPackages(e.target.value)}
                  className="form-input"
                  min="0"
                  required
                />
              </div>
            </div>

            <div>
              <label className="form-label">
                <MessageSquare className="w-4 h-4 inline mr-2" />
                Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="form-input min-h-[100px] resize-vertical"
                placeholder="Add any additional notes..."
                rows={4}
              />
            </div>

            {emailStatus.enabled && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4">
                <div className="flex items-center gap-2 text-green-700">
                  <Mail className="w-4 h-4" />
                  <span className="text-sm font-medium">Auto-Email Enabled</span>
                </div>
                <p className="text-xs text-green-600 mt-1">
                  Email notifications will be sent automatically upon form submission
                </p>
                {emailStatus.sending && (
                  <p className="text-xs text-blue-600 mt-1 animate-pulse">
                    📧 Sending email notification...
                  </p>
                )}
              </div>
            )}

            <div className="flex gap-4">
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn-primary flex-1"
              >
                Create Record & Generate QR
              </motion.button>

              <motion.button
                type="button"
                onClick={() => navigate('/records')}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn-secondary"
              >
                View Records
              </motion.button>
            </div>
          </form>
        </motion.div>

        <motion.button
          onClick={() => navigate('/admin')}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full bg-gray-800 hover:bg-gray-900 text-white font-medium px-4 py-3 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
        >
          <Settings className="w-5 h-5" />
          Admin Area
        </motion.button>
      </div>
    </div>
  );
};

export default MainForm;