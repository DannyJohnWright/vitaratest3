import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, Trash2, Building2, Mail, Edit3 } from 'lucide-react';
import { getBusinesses, addBusiness, removeBusiness } from '../utils/businessData';

const AdminArea = () => {
  const navigate = useNavigate();
  const [businesses, setBusinesses] = useState(getBusinesses());
  const [newBusiness, setNewBusiness] = useState({ name: '', email: '', collectors: [''], photoId: null, status: 'Solvent' });
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({ name: '', email: '', collectors: [''], photoId: null, status: 'Solvent' });

  const addCollectorField = () => {
    setNewBusiness(prev => ({
      ...prev,
      collectors: [...prev.collectors, '']
    }));
  };

  const removeCollectorField = (index) => {
    setNewBusiness(prev => ({
      ...prev,
      collectors: prev.collectors.filter((_, i) => i !== index)
    }));
  };

  const updateCollector = (index, value) => {
    setNewBusiness(prev => ({
      ...prev,
      collectors: prev.collectors.map((collector, i) => i === index ? value : collector)
    }));
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setNewBusiness(prev => ({ ...prev, photoId: e.target.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const addEditCollectorField = () => {
    setEditData(prev => ({
      ...prev,
      collectors: [...prev.collectors, '']
    }));
  };

  const removeEditCollectorField = (index) => {
    setEditData(prev => ({
      ...prev,
      collectors: prev.collectors.filter((_, i) => i !== index)
    }));
  };

  const updateEditCollector = (index, value) => {
    setEditData(prev => ({
      ...prev,
      collectors: prev.collectors.map((collector, i) => i === index ? value : collector)
    }));
  };

  const handleEditPhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setEditData(prev => ({ ...prev, photoId: e.target.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddBusiness = (e) => {
    e.preventDefault();
    if (!newBusiness.name || !newBusiness.email || newBusiness.collectors.some(c => !c.trim())) return;

    const business = {
      id: Date.now().toString(),
      name: newBusiness.name,
      email: newBusiness.email,
      collectors: newBusiness.collectors.filter(c => c.trim()),
      photoId: newBusiness.photoId,
      status: newBusiness.status
    };

    addBusiness(business);
    setBusinesses(getBusinesses());
    setNewBusiness({ name: '', email: '', collectors: [''], photoId: null, status: 'Solvent' });
  };

  const handleRemoveBusiness = (id) => {
    if (window.confirm('Are you sure you want to remove this business?')) {
      removeBusiness(id);
      setBusinesses(getBusinesses());
    }
  };

  const startEdit = (business) => {
    setEditingId(business.id);
    setEditData({
      name: business.name,
      email: business.email,
      collectors: business.collectors || [''],
      photoId: business.photoId || null,
      status: business.status || 'Solvent'
    });
  };

  const saveEdit = () => {
    const updatedBusinesses = businesses.map(b =>
      b.id === editingId ? { ...b, ...editData } : b
    );
    localStorage.setItem('businesses', JSON.stringify(updatedBusinesses));
    setBusinesses(updatedBusinesses);
    setEditingId(null);
    setEditData({ name: '', email: '', collectors: [''], photoId: null, status: 'Solvent' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditData({ name: '', email: '', collectors: [''], photoId: null, status: 'Solvent' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 p-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6 mb-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Admin Area</h1>
            <motion.button
              onClick={() => navigate('/')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="btn-secondary flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Main
            </motion.button>
            <motion.button
              onClick={() => navigate('/records')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="btn-primary flex items-center gap-2"
            >
              <Building2 className="w-4 h-4" />
              Business Records
            </motion.button>
          </div>

          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Add New Business
            </h2>

            <form onSubmit={handleAddBusiness} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">
                    <Building2 className="w-4 h-4 inline mr-2" />
                    Business Name
                  </label>
                  <input
                    type="text"
                    value={newBusiness.name}
                    onChange={(e) => setNewBusiness(prev => ({ ...prev, name: e.target.value }))}
                    className="form-input"
                    placeholder="Enter business name"
                    required
                  />
                </div>

                <div>
                  <label className="form-label">
                    <Mail className="w-4 h-4 inline mr-2" />
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={newBusiness.email}
                    onChange={(e) => setNewBusiness(prev => ({ ...prev, email: e.target.value }))}
                    className="form-input"
                    placeholder="Enter email address"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="form-label flex items-center justify-between">
                  <span>Collectors Names</span>
                  <motion.button
                    type="button"
                    onClick={addCollectorField}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm"
                  >
                    + Add Collector
                  </motion.button>
                </label>
                <div className="space-y-2">
                  {newBusiness.collectors.map((collector, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={collector}
                        onChange={(e) => updateCollector(index, e.target.value)}
                        className="form-input flex-1"
                        placeholder={`Collector ${index + 1} name`}
                        required
                      />
                      {newBusiness.collectors.length > 1 && (
                        <motion.button
                          type="button"
                          onClick={() => removeCollectorField(index)}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </motion.button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="form-label">
                  Photo ID
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="form-input"
                />
                {newBusiness.photoId && (
                  <div className="mt-2">
                    <img
                      src={newBusiness.photoId}
                      alt="Photo ID Preview"
                      className="w-32 h-32 object-cover rounded border"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="form-label">
                  Business Status
                </label>
                <select
                  value={newBusiness.status}
                  onChange={(e) => setNewBusiness(prev => ({ ...prev, status: e.target.value }))}
                  className="form-input"
                  required
                >
                  <option value="Solvent">Solvent</option>
                  <option value="In Debt">In Debt</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn-primary"
              >
                Add Business
              </motion.button>
            </form>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Existing Businesses</h2>

            {businesses.length === 0 ? (
              <div className="text-center py-8">
                <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No businesses added yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {businesses.map((business) => (
                  <motion.div
                    key={business.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-gray-50 rounded-lg p-4 flex items-center justify-between"
                  >
                    {editingId === business.id ? (
                      <div className="flex-1 space-y-4 mr-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <input
                            type="text"
                            value={editData.name}
                            onChange={(e) => setEditData(prev => ({ ...prev, name: e.target.value }))}
                            className="form-input"
                            placeholder="Business name"
                          />
                          <input
                            type="email"
                            value={editData.email}
                            onChange={(e) => setEditData(prev => ({ ...prev, email: e.target.value }))}
                            className="form-input"
                            placeholder="Email address"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <label className="text-sm font-medium text-gray-700">Collectors</label>
                            <motion.button
                              type="button"
                              onClick={addEditCollectorField}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              className="bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded text-xs"
                            >
                              + Add
                            </motion.button>
                          </div>
                          <div className="space-y-2">
                            {editData.collectors.map((collector, index) => (
                              <div key={index} className="flex gap-2">
                                <input
                                  type="text"
                                  value={collector}
                                  onChange={(e) => updateEditCollector(index, e.target.value)}
                                  className="form-input flex-1 text-sm"
                                  placeholder={`Collector ${index + 1}`}
                                />
                                {editData.collectors.length > 1 && (
                                  <motion.button
                                    type="button"
                                    onClick={() => removeEditCollectorField(index)}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </motion.button>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="text-sm font-medium text-gray-700 block mb-2">Photo ID</label>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleEditPhotoUpload}
                            className="form-input text-sm"
                          />
                          {editData.photoId && (
                            <div className="mt-2">
                              <img
                                src={editData.photoId}
                                alt="Photo ID"
                                className="w-20 h-20 object-cover rounded border"
                              />
                            </div>
                          )}
                        </div>

                        <div>
                          <label className="text-sm font-medium text-gray-700 block mb-2">Status</label>
                          <select
                            value={editData.status}
                            onChange={(e) => setEditData(prev => ({ ...prev, status: e.target.value }))}
                            className="form-input text-sm"
                          >
                            <option value="Solvent">Solvent</option>
                            <option value="In Debt">In Debt</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </div>
                      </div>
                    ) : (
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Building2 className="w-4 h-4 text-blue-600" />
                          <span className="font-medium text-gray-900">{business.name}</span>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            business.status === 'Solvent' ? 'bg-green-100 text-green-800' :
                            business.status === 'In Debt' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {business.status || 'Solvent'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mb-2">
                          <Mail className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-600">{business.email}</span>
                        </div>
                        {business.collectors && business.collectors.length > 0 && (
                          <div className="mb-2">
                            <span className="text-sm text-gray-500">Collectors: </span>
                            <span className="text-sm text-gray-700">{business.collectors.join(', ')}</span>
                          </div>
                        )}
                        {business.photoId && (
                          <div className="mb-2">
                            <img
                              src={business.photoId}
                              alt="Photo ID"
                              className="w-16 h-16 object-cover rounded border"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      {editingId === business.id ? (
                        <>
                          <motion.button
                            onClick={saveEdit}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="bg-green-500 hover:bg-green-600 text-white p-2 rounded-lg"
                          >
                            Save
                          </motion.button>
                          <motion.button
                            onClick={cancelEdit}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="bg-gray-500 hover:bg-gray-600 text-white p-2 rounded-lg"
                          >
                            Cancel
                          </motion.button>
                        </>
                      ) : (
                        <>
                          <motion.button
                            onClick={() => startEdit(business)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg"
                          >
                            <Edit3 className="w-4 h-4" />
                          </motion.button>
                          <motion.button
                            onClick={() => handleRemoveBusiness(business.id)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </motion.button>
                        </>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminArea;