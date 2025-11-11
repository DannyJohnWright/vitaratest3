import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import SignatureCanvas from 'react-signature-canvas';
import { ArrowLeft, Save, Trash2, Edit3, Package, FileText, User, Building2, MessageSquare, Lock } from 'lucide-react';
import { getRecordById, updateRecord } from '../utils/businessData';
import { supabase } from '../../lib/supabase';

const QRScanner = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const sigCanvas = useRef();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [signature, setSignature] = useState('');
  const [hasSignatureChanged, setHasSignatureChanged] = useState(false);
  const [error, setError] = useState(null);
  const [pinRequired, setPinRequired] = useState(true);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');

  useEffect(() => {
    const loadRecord = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log('QRScanner: Loading record with ID:', id);
        console.log('QRScanner: Current URL:', window.location.href);
        console.log('Loading record with ID:', id);

        // Ensure localStorage is ready
        await new Promise(resolve => setTimeout(resolve, 100));

        const foundRecord = getRecordById(id);
        console.log('QRScanner: Found record:', foundRecord);
        console.log('Found record:', foundRecord);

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

    if (id) {
      loadRecord();
    } else {
      setError('No record ID provided');
      setLoading(false);
    }
  }, [id]);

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

    console.log('Saving updated record:', updatedRecord);
    updateRecord(updatedRecord);
    setRecord(updatedRecord);
    setIsEditing(false);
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

  const saveSignature = () => {
    if (sigCanvas.current && !sigCanvas.current.isEmpty()) {
      const signatureData = sigCanvas.current.toDataURL();
      setSignature(signatureData);
      setHasSignatureChanged(true);
    }
  };

  const handleSignatureEnd = () => {
    if (sigCanvas.current && !sigCanvas.current.isEmpty()) {
      const signatureData = sigCanvas.current.toDataURL();
      setSignature(signatureData);
      setHasSignatureChanged(true);
    }
  };

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (pin === '1996') {
      setPinError('');
      setPinRequired(false);
    } else {
      setPinError('Incorrect PIN');
      setPin('');
    }
  };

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

  if (pinRequired) {
    // PIN protection screen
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
            <p className="text-gray-600">Enter PIN to access record</p>
          </div>
          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div>
              <label className="form-label">PIN</label>
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="form-input text-center text-lg tracking-widest"
                placeholder="Enter PIN"
                maxLength="4"
                required
              />
              {pinError && (
                <p className="text-red-500 text-sm mt-2">{pinError}</p>
              )}
            </div>
            <div>
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full btn-primary text-lg py-3"
              >
                Access Record
              </motion.button>
            </div>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 p-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Record Details</h1>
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

              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-gray-800">Package Details</h2>
                  <motion.button
                    onClick={() => setIsEditing(!isEditing)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg"
                  >
                    <Edit3 className="w-4 h-4" />
                  </motion.button>
                </div>

                {isEditing ? (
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

                    <div className="flex gap-2">
                      <motion.button
                        onClick={handleSave}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="btn-primary flex items-center gap-2"
                      >
                        <Save className="w-4 h-4" />
                        Save Changes
                      </motion.button>

                      <motion.button
                        onClick={() => setIsEditing(false)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="btn-secondary"
                      >
                        Cancel
                      </motion.button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-green-600" />
                        <span className="font-medium">{record.letters} Letters</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Package className="w-5 h-5 text-green-600" />
                        <span className="font-medium">{record.packages} Packages</span>
                      </div>
                    </div>

                    {record.notes && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <MessageSquare className="w-4 h-4 text-green-600" />
                          <span className="font-medium text-gray-700">Notes:</span>
                        </div>
                        <p className="text-gray-600 bg-white p-3 rounded border">{record.notes}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Client Signature</h2>

                {signature && (
                  <div className="mb-4">
                    <img src={signature} alt="Signature" className="border rounded-lg max-w-full bg-white" />
                  </div>
                )}

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 bg-white">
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
                    onClick={saveSignature}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="btn-primary flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    Save Signature
                  </motion.button>

                  <motion.button
                    onClick={clearSignature}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="btn-secondary flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Clear
                  </motion.button>
                </div>

                {(hasSignatureChanged || isEditing) && (
                  <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-800">
                      Don't forget to save your changes!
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

export default QRScanner;