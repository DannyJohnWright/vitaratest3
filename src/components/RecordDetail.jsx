import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, User, Mail, Phone, Building, Calendar, Clock, FileText, Package, MapPin, Edit3, Save, X, Camera } from 'lucide-react';
import { getRecordById, updateRecord } from '../utils/businessData';

const RecordDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [recordImages, setRecordImages] = useState({});

  useEffect(() => {
    const fetchRecord = () => {
      console.log('RecordDetail: Fetching record with ID:', id);
      const foundRecord = getRecordById(id);

      if (foundRecord) {
        console.log('RecordDetail: Record found:', foundRecord);
        setRecord(foundRecord);
        setEditData({
          letters: foundRecord.letters || 0,
          packages: foundRecord.packages || 0,
          notes: foundRecord.notes || ''
        });
      } else {
        console.log('RecordDetail: No record found for ID:', id);
      }
      setLoading(false);
    };

    // Load saved images from localStorage
    const savedImages = localStorage.getItem('recordImages');
    if (savedImages) {
      setRecordImages(JSON.parse(savedImages));
    }

    fetchRecord();
  }, [id]);

  const formatDateTime = (timestamp) => {
    const date = new Date(timestamp);
    return {
      date: date.toLocaleDateString('en-GB', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      }),
      time: date.toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      })
    };
  };

  const handleSave = () => {
    if (!record) return;

    const updatedRecord = {
      ...record,
      letters: parseInt(editData.letters) || 0,
      packages: parseInt(editData.packages) || 0,
      notes: editData.notes || '',
      lastUpdated: new Date().toISOString()
    };

    updateRecord(updatedRecord);
    setRecord(updatedRecord);
    setEditing(false);
  };

  const handleCancel = () => {
    setEditData({
      letters: record.letters || 0,
      packages: record.packages || 0,
      notes: record.notes || ''
    });
    setEditing(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading record...</p>
        </div>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-100 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-8 text-center max-w-md"
        >
          <div className="text-red-500 mb-4">
            <FileText className="w-16 h-16 mx-auto" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Record Not Found</h2>
          <p className="text-gray-600 mb-6">The record with ID "{id}" could not be found.</p>
          <motion.button
            onClick={() => navigate('/records')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="btn-primary flex items-center gap-2 mx-auto"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Records
          </motion.button>
        </motion.div>
      </div>
    );
  }

  const dateTime = formatDateTime(record.timestamp);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <motion.button
                  onClick={() => navigate('/records')}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </motion.button>
                <div>
                  <h1 className="text-2xl font-bold">Business Record</h1>
                  <p className="text-blue-100">Record ID: {record.id}</p>
                </div>
              </div>
              <motion.button
                onClick={() => setEditing(!editing)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors"
              >
                {editing ? <X className="w-5 h-5" /> : <Edit3 className="w-5 h-5" />}
              </motion.button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Business Information */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="space-y-6"
              >
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Building className="w-5 h-5 text-blue-600" />
                    Business Information
                  </h2>

                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <Building className="w-5 h-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-gray-500">Business Name</p>
                        <p className="text-lg font-semibold text-gray-900">{record.business || 'N/A'}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <User className="w-5 h-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-gray-500">Contact Name</p>
                        <p className="text-lg font-semibold text-gray-900">{record.name || 'N/A'}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Mail className="w-5 h-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-gray-500">Email Address</p>
                        <p className="text-lg text-gray-900">{record.email || 'N/A'}</p>
                      </div>
                    </div>

                    {record.phone && (
                      <div className="flex items-start gap-3">
                        <Phone className="w-5 h-5 text-blue-600 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-gray-500">Phone Number</p>
                          <p className="text-lg text-gray-900">{record.phone}</p>
                        </div>
                      </div>
                    )}

                    {record.address && (
                      <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-blue-600 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-gray-500">Address</p>
                          <p className="text-lg text-gray-900">{record.address}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Collectors Information */}
                {record.collectors && record.collectors.length > 0 && (
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-6 border border-green-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <User className="w-5 h-5 text-green-600" />
                      Collectors
                    </h3>
                    <div className="space-y-2">
                      {record.collectors.map((collector, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span className="text-gray-700">{collector.name || collector}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Delivery Information */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="space-y-6"
              >
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-6 border border-purple-200">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Package className="w-5 h-5 text-purple-600" />
                    Delivery Information
                  </h2>

                  {editing ? (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Number of Letters
                        </label>
                        <input
                          type="number"
                          value={editData.letters}
                          onChange={(e) => setEditData(prev => ({ ...prev, letters: e.target.value }))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          min="0"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Number of Packages
                        </label>
                        <input
                          type="number"
                          value={editData.packages}
                          onChange={(e) => setEditData(prev => ({ ...prev, packages: e.target.value }))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          min="0"
                        />
                      </div>

                      <div className="flex gap-3 pt-4">
                        <motion.button
                          onClick={handleSave}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg flex items-center justify-center gap-2"
                        >
                          <Save className="w-4 h-4" />
                          Save Changes
                        </motion.button>
                        <motion.button
                          onClick={handleCancel}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-2 px-4 rounded-lg flex items-center justify-center gap-2"
                        >
                          <X className="w-4 h-4" />
                          Cancel
                        </motion.button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-4 bg-white rounded-lg border border-purple-200">
                          <FileText className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                          <p className="text-2xl font-bold text-gray-900">{record.letters || 0}</p>
                          <p className="text-sm text-gray-600">Letters</p>
                        </div>

                        <div className="text-center p-4 bg-white rounded-lg border border-purple-200">
                          <Package className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                          <p className="text-2xl font-bold text-gray-900">{record.packages || 0}</p>
                          <p className="text-sm text-gray-600">Packages</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Timestamp Information */}
                <div className="bg-gradient-to-br from-orange-50 to-yellow-50 rounded-lg p-6 border border-orange-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-orange-600" />
                    Record Details
                  </h3>

                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4 h-4 text-orange-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-500">Date Created</p>
                        <p className="text-gray-900">{dateTime.date}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Clock className="w-4 h-4 text-orange-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-500">Time Created</p>
                        <p className="text-gray-900">{dateTime.time}</p>
                      </div>
                    </div>

                    {record.lastUpdated && (
                      <div className="flex items-center gap-3">
                        <Edit3 className="w-4 h-4 text-orange-600" />
                        <div>
                          <p className="text-sm font-medium text-gray-500">Last Updated</p>
                          <p className="text-gray-900">{formatDateTime(record.lastUpdated).date} at {formatDateTime(record.lastUpdated).time}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Notes Section */}
                <div className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-lg p-6 border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-gray-600" />
                    Notes
                  </h3>

                  {editing ? (
                    <textarea
                      value={editData.notes}
                      onChange={(e) => setEditData(prev => ({ ...prev, notes: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                      rows={4}
                      placeholder="Add notes about this record..."
                    />
                  ) : (
                    <div className="bg-white rounded-lg p-4 border border-gray-200 min-h-[100px]">
                      {record.notes ? (
                        <p className="text-gray-700 whitespace-pre-wrap">{record.notes}</p>
                      ) : (
                        <p className="text-gray-400 italic">No notes added</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Scanned Image Section */}
                {recordImages[record.id] && (
                  <div className="bg-gradient-to-br from-teal-50 to-cyan-50 rounded-lg p-6 border border-teal-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Camera className="w-5 h-5 text-teal-600" />
                      Scanned Image
                    </h3>

                    <div className="bg-white rounded-lg p-4 border border-teal-200">
                      <img
                        src={recordImages[record.id]}
                        alt="Scanned document"
                        className="w-full h-auto rounded-lg shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => {
                          const newWindow = window.open();
                          newWindow.document.write(`<img src="${recordImages[record.id]}" style="max-width: 100%; height: auto;" />`);
                        }}
                      />
                      <p className="text-sm text-gray-500 mt-2 text-center">Click image to view full size</p>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default RecordDetail;