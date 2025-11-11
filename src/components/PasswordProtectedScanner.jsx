import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import SignatureCanvas from 'react-signature-canvas';
import { ArrowLeft, Save, Trash2, Package, FileText, User, Building2, MessageSquare, Lock } from 'lucide-react';
import { getRecordById, updateRecord } from '../utils/businessData';

const PasswordProtectedScanner = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const sigCanvas = useRef();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editData, setEditData] = useState({});
  const [signature, setSignature] = useState('');
  const [hasSignatureChanged, setHasSignatureChanged] = useState(false);
  const [error, setError] = useState(null);

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (password === '1996') {
      setIsAuthenticated(true);
      setPasswordError('');
      loadRecord();
    } else {
      setPasswordError('Incorrect password/PIN');
      setPassword('');
    }
  };

  const loadRecord = async () => {
    try {
      setLoading(true);
      setError(null);
      
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const foundRecord = getRecordById(id);
      
      if (foundRecord) {
        setRecord(foundRecord);
        setEditData({
          letters: foundRecord.letters || 0,
          packages: foundRecord.packages || 0,
          notes: foundRecord.notes || ''
        });
        if (foundRecord.signature) {
          setSignature(foundRecord.signature);
        }
      } else {
        setError(`Record with ID "${id}" not found`);
      }
    } catch (err) {
      console.error('Error loading record:', err);
      setError('Failed to load record');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!record) return;

    const updatedRecord = {
      ...record,
      letters: parseInt(editData.letters) || 0,
      packages: parseInt(editData.packages) || 0,
      notes: editData.notes || '',
      signature: signature || record.signature,
      lastUpdated: new Date().toISOString()
    };

    updateRecord(updatedRecord);
    setRecord(updatedRecord);
    setHasSignatureChanged(false);
    alert('Record updated successfully!');
  };

  const clearSignature = () => {
    if (sigCanvas.current) {
      sigCanvas.current.clear();
    }
    setSignature('');
    setHasSignatureChanged(true);
  };

  const handleSignatureEnd = () => {
    if (sigCanvas.current && !sigCanvas.current.isEmpty()) {
      const signatureData = sigCanvas.current.toDataURL();
      setSignature(signatureData);
      setHasSignatureChanged(true);
    }
  };

  // Password protection screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md"
        >
          <div className="text-center mb-6">
            <Lock className="w-16 h-16 text-blue-600 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Secure Access</h1>
            <p className="text-gray-600">Enter password/PIN to access record</p>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="form-label">
                Password/PIN
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-input text-center text-lg tracking-widest"
                placeholder="Enter PIN"
                maxLength="4"
                required
              />
              {passwordError && (
                <p className="text-red-500 text-sm mt-2">{passwordError}</p>
              )}
            </div>

            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full btn-primary text-lg py-3"
            >
              Access Record
            </motion.button>
          </form>

          <div className="mt-6 text-center">
            <motion.button
              onClick={() => navigate('/')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="text-gray-500 hover:text-gray-700 text-sm"
            >
              ← Back to Home
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  // Loading screen
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900">Loading record...</h2>
          <p className="text-gray-600 mt-2">Record ID: {id}</p>
        </div>
      </div>
    );
  }

  // Error screen
  if (error || !record) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Record Not Found</h2>
          <p className="text-gray-600 mb-2">{error || 'The requested record could not be found.'}</p>
          <p className="text-sm text-gray-500 mb-6">Record ID: {id}</p>
          <div className="space-y-2">
            <motion.button
              onClick={() => navigate('/')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="btn-primary w-full"
            >
              Go Back Home
            </motion.button>
          </div>
        </div>
      </div>
    );
  }

  // Main record editing interface
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 p-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Edit Record</h1>
            <motion.button
              onClick={() => navigate('/')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="btn-secondary flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </motion.button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Business Information */}
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Business Information</h2>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-blue-600" />
                    <span className="font-medium">{record.business}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="w-5 h-5 text-blue-600" />
                    <span>{record.name}</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    Created: {new Date(record.timestamp).toLocaleString()}
                  </div>
                  {record.lastUpdated && (
                    <div className="text-sm text-gray-600">
                      Last Updated: {new Date(record.lastUpdated).toLocaleString()}
                    </div>
                  )}
                </div>
              </div>

              {/* Editable Package Details */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Package Details</h2>
                <div className="space-y-4">
                  <div>
                    <label className="form-label">
                      <FileText className="w-4 h-4 inline mr-2" />
                      Number of Letters
                    </label>
                    <input
                      type="number"
                      value={editData.letters}
                      onChange={(e) => setEditData(prev => ({ ...prev, letters: e.target.value }))}
                      className="form-input"
                      min="0"
                    />
                  </div>

                  <div>
                    <label className="form-label">
                      <Package className="w-4 h-4 inline mr-2" />
                      Number of Packages
                    </label>
                    <input
                      type="number"
                      value={editData.packages}
                      onChange={(e) => setEditData(prev => ({ ...prev, packages: e.target.value }))}
                      className="form-input"
                      min="0"
                    />
                  </div>

                  <div>
                    <label className="form-label">
                      <MessageSquare className="w-4 h-4 inline mr-2" />
                      Notes
                    </label>
                    <textarea
                      value={editData.notes}
                      onChange={(e) => setEditData(prev => ({ ...prev, notes: e.target.value }))}
                      className="form-input min-h-[100px] resize-vertical"
                      placeholder="Add any additional notes..."
                      rows={4}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Digital Signature Area */}
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Client Signature</h2>

                {signature && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-600 mb-2">Current Signature:</p>
                    <img src={signature} alt="Signature" className="border rounded-lg max-w-full bg-white" />
                  </div>
                )}

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 bg-white">
                  <p className="text-sm text-gray-500 mb-2 text-center">Draw your signature below:</p>
                  <SignatureCanvas
                    ref={sigCanvas}
                    onEnd={handleSignatureEnd}
                    canvasProps={{
                      width: 400,
                      height: 200,
                      className: 'signature-canvas w-full h-48 border rounded'
                    }}
                    backgroundColor="white"
                  />
                </div>

                <div className="flex gap-2 mt-4">
                  <motion.button
                    onClick={clearSignature}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="btn-secondary flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Clear Signature
                  </motion.button>
                </div>
              </div>

              {/* Save Button */}
              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-6">
                <motion.button
                  onClick={handleSave}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full btn-primary flex items-center justify-center gap-2 text-lg py-4"
                >
                  <Save className="w-5 h-5" />
                  Save All Changes
                </motion.button>

                {hasSignatureChanged && (
                  <div className="mt-4 p-3 bg-yellow-100 border border-yellow-300 rounded-lg">
                    <p className="text-sm text-yellow-800">
                      ⚠️ Don't forget to save your changes!
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default PasswordProtectedScanner;