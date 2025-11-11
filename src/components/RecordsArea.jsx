import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Download, Mail, Calendar, User, Package, FileText, Edit3, Clock, QrCode, Camera, Eye } from 'lucide-react';
import { getRecords, updateRecord } from '../utils/businessData';
import { generateQRCode, sendEmailWithQR } from '../utils/qrUtils';
import ScanLetterModal from './ScanLetterModal';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';
import { saveAs } from 'file-saver';

const RecordsArea = () => {
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [qrCodes, setQrCodes] = useState({});
  const [loading, setLoading] = useState({});
  const [editingRecord, setEditingRecord] = useState(null);
  const [editData, setEditData] = useState({});
  const [emailLoading, setEmailLoading] = useState({});
  const [scanModalOpen, setScanModalOpen] = useState(false);
  const [selectedRecordForScan, setSelectedRecordForScan] = useState(null);
  const [recordImages, setRecordImages] = useState({});
  const [docLoading, setDocLoading] = useState({});

  useEffect(() => {
    loadRecords();
    // Load saved images from localStorage
    const savedImages = localStorage.getItem('recordImages');
    if (savedImages) {
      setRecordImages(JSON.parse(savedImages));
    }
  }, []);

  const loadRecords = () => {
    setRecords(getRecords());
  };

  const startEdit = (record) => {
    setEditingRecord(record.id);
    setEditData({
      letters: record.letters || 0,
      packages: record.packages || 0,
      notes: record.notes || ''
    });
  };

  const saveEdit = () => {
    if (!editingRecord) return;

    const recordToUpdate = records.find(r => r.id === editingRecord);
    if (recordToUpdate) {
      const updatedRecord = {
        ...recordToUpdate,
        letters: parseInt(editData.letters) || 0,
        packages: parseInt(editData.packages) || 0,
        notes: editData.notes || '',
        lastUpdated: new Date().toISOString()
      };

      updateRecord(updatedRecord);
      loadRecords();
      setEditingRecord(null);
      setEditData({});
    }
  };

  const cancelEdit = () => {
    setEditingRecord(null);
    setEditData({});
  };

  const formatDateTime = (timestamp) => {
    const date = new Date(timestamp);
    return {
      date: date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }),
      time: date.toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      })
    };
  };

  const handleGenerateQR = async (record) => {
    setLoading(prev => ({ ...prev, [record.id]: true }));

    try {
      const qrCodeUrl = await generateQRCode(record.id);
      setQrCodes(prev => ({ ...prev, [record.id]: qrCodeUrl }));
      console.log('QR code generated successfully for record:', record.id);
    } catch (error) {
      console.error('Error generating QR code:', error);
      alert('Error generating QR code');
    } finally {
      setLoading(prev => ({ ...prev, [record.id]: false }));
    }
  };

  const handleSendEmail = async (record) => {
    if (!qrCodes[record.id]) {
      alert('Please generate QR code first');
      return;
    }

    setEmailLoading(prev => ({ ...prev, [record.id]: true }));

    try {
      await sendEmailWithQR(record.email, qrCodes[record.id], record);
      alert(`QR code sent to ${record.email}`);
    } catch (error) {
      console.error('Error sending email:', error);
      alert('Error sending email');
    } finally {
      setEmailLoading(prev => ({ ...prev, [record.id]: false }));
    }
  };

  const downloadQR = (qrCodeUrl, recordId) => {
    const link = document.createElement('a');
    link.href = qrCodeUrl;
    link.download = `qr-code-${recordId}.png`;
    link.click();
  };

  const handleScanLetter = (record) => {
    setSelectedRecordForScan(record);
    setScanModalOpen(true);
  };

  const handleImageSave = (recordId, imageData) => {
    const newImages = { ...recordImages, [recordId]: imageData };
    setRecordImages(newImages);
    localStorage.setItem('recordImages', JSON.stringify(newImages));
  };

  const handleViewImage = (recordId) => {
    if (recordImages[recordId]) {
      const newWindow = window.open();
      newWindow.document.write(`<img src="${recordImages[recordId]}" style="max-width: 100%; height: auto;" />`);
    }
  };

  const generateWordDoc = async (record) => {
    setDocLoading(prev => ({ ...prev, [record.id]: true }));

    try {
      const dateTime = formatDateTime(record.timestamp);
      const scanUrl = `${window.location.origin}/record/${record.id}`;

      const doc = new Document({
        sections: [
          {
            properties: {},
            children: [
              // Header
              new Paragraph({
                children: [
                  new TextRun({
                    text: "Business Record Report",
                    bold: true,
                    size: 32,
                    color: "2E86AB"
                  })
                ],
                heading: HeadingLevel.TITLE,
                alignment: AlignmentType.CENTER,
                spacing: { after: 400 }
              }),

              // Record ID
              new Paragraph({
                children: [
                  new TextRun({
                    text: `Record ID: ${record.id}`,
                    bold: true,
                    size: 24
                  })
                ],
                spacing: { after: 200 }
              }),

              // Business Information Section
              new Paragraph({
                children: [
                  new TextRun({
                    text: "Business Information",
                    bold: true,
                    size: 28,
                    color: "2E86AB"
                  })
                ],
                heading: HeadingLevel.HEADING_1,
                spacing: { before: 300, after: 200 }
              }),

              new Paragraph({
                children: [
                  new TextRun({
                    text: "Business Name: ",
                    bold: true
                  }),
                  new TextRun({
                    text: record.business || 'N/A'
                  })
                ],
                spacing: { after: 100 }
              }),

              new Paragraph({
                children: [
                  new TextRun({
                    text: "Contact Name: ",
                    bold: true
                  }),
                  new TextRun({
                    text: record.name || 'N/A'
                  })
                ],
                spacing: { after: 100 }
              }),

              new Paragraph({
                children: [
                  new TextRun({
                    text: "Email: ",
                    bold: true
                  }),
                  new TextRun({
                    text: record.email || 'N/A'
                  })
                ],
                spacing: { after: 100 }
              }),

              new Paragraph({
                children: [
                  new TextRun({
                    text: "Phone: ",
                    bold: true
                  }),
                  new TextRun({
                    text: record.phone || 'N/A'
                  })
                ],
                spacing: { after: 300 }
              }),

              // Delivery Information Section
              new Paragraph({
                children: [
                  new TextRun({
                    text: "Delivery Information",
                    bold: true,
                    size: 28,
                    color: "2E86AB"
                  })
                ],
                heading: HeadingLevel.HEADING_1,
                spacing: { before: 300, after: 200 }
              }),

              new Paragraph({
                children: [
                  new TextRun({
                    text: "Letters: ",
                    bold: true
                  }),
                  new TextRun({
                    text: String(record.letters || 0)
                  })
                ],
                spacing: { after: 100 }
              }),

              new Paragraph({
                children: [
                  new TextRun({
                    text: "Packages: ",
                    bold: true
                  }),
                  new TextRun({
                    text: String(record.packages || 0)
                  })
                ],
                spacing: { after: 100 }
              }),

              new Paragraph({
                children: [
                  new TextRun({
                    text: "Date: ",
                    bold: true
                  }),
                  new TextRun({
                    text: dateTime.date
                  })
                ],
                spacing: { after: 100 }
              }),

              new Paragraph({
                children: [
                  new TextRun({
                    text: "Time: ",
                    bold: true
                  }),
                  new TextRun({
                    text: dateTime.time
                  })
                ],
                spacing: { after: 300 }
              }),

              // Collectors Section (if available)
              ...(record.collectors && record.collectors.length > 0 ? [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: "Collectors",
                      bold: true,
                      size: 28,
                      color: "2E86AB"
                    })
                  ],
                  heading: HeadingLevel.HEADING_1,
                  spacing: { before: 300, after: 200 }
                }),
                ...record.collectors.map((collector, index) =>
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: `${index + 1}. ${collector.name || collector}`
                      })
                    ],
                    spacing: { after: 100 }
                  })
                )
              ] : []),

              // Notes Section (if available)
              ...(record.notes ? [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: "Notes",
                      bold: true,
                      size: 28,
                      color: "2E86AB"
                    })
                  ],
                  heading: HeadingLevel.HEADING_1,
                  spacing: { before: 300, after: 200 }
                }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: record.notes
                    })
                  ],
                  spacing: { after: 300 }
                })
              ] : []),

              // QR Code Section
              new Paragraph({
                children: [
                  new TextRun({
                    text: "QR Code Access",
                    bold: true,
                    size: 28,
                    color: "2E86AB"
                  })
                ],
                heading: HeadingLevel.HEADING_1,
                spacing: { before: 300, after: 200 }
              }),
              new Paragraph({
                children: [
                  new TextRun({
                    text: "Scan URL: ",
                    bold: true
                  }),
                  new TextRun({
                    text: scanUrl
                  })
                ],
                spacing: { after: 300 }
              }),

              // Footer
              new Paragraph({
                children: [
                  new TextRun({
                    text: `Generated on: ${new Date().toLocaleString()}`,
                    italics: true,
                    size: 18,
                    color: "666666"
                  })
                ],
                alignment: AlignmentType.CENTER,
                spacing: { before: 600 }
              })
            ]
          }
        ]
      });

      const buffer = await Packer.toBuffer(doc);
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
      saveAs(blob, `business-record-${record.id}-${dateTime.date.replace(/\//g, '-')}.docx`);

    } catch (error) {
      console.error('Error generating Word document:', error);
      alert('Error generating Word document');
    } finally {
      setDocLoading(prev => ({ ...prev, [record.id]: false }));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-4">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6 mb-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Business Records</h1>
            <motion.button
              onClick={() => navigate('/')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="btn-secondary flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Form
            </motion.button>
          </div>

          {records.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No records found</p>
              <p className="text-gray-400">Create your first record to get started</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {records.map((record) => (
                <motion.div
                  key={record.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200 relative"
                >
                  <div className="absolute top-4 right-4">
                    <motion.button
                      onClick={() => startEdit(record)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg shadow-sm"
                      title="Edit Record"
                    >
                      <Edit3 className="w-4 h-4" />
                    </motion.button>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-blue-600" />
                      <span className="font-medium">{record.name}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-blue-600" />
                      <span className="text-sm text-gray-600">{record.business}</span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-blue-600" />
                        <span className="text-sm text-gray-600">
                          {formatDateTime(record.timestamp).date}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-blue-600" />
                        <span className="text-sm text-gray-600">
                          {formatDateTime(record.timestamp).time}
                        </span>
                      </div>
                    </div>

                    {editingRecord === record.id ? (
                      <div className="space-y-3 bg-white p-4 rounded-lg border">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-xs font-medium text-gray-700">Letters</label>
                            <input
                              type="number"
                              value={editData.letters}
                              onChange={(e) => setEditData(prev => ({ ...prev, letters: e.target.value }))}
                              className="w-full px-2 py-1 text-sm border rounded"
                              min="0"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-gray-700">Packages</label>
                            <input
                              type="number"
                              value={editData.packages}
                              onChange={(e) => setEditData(prev => ({ ...prev, packages: e.target.value }))}
                              className="w-full px-2 py-1 text-sm border rounded"
                              min="0"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-xs font-medium text-gray-700">Notes</label>
                          <textarea
                            value={editData.notes}
                            onChange={(e) => setEditData(prev => ({ ...prev, notes: e.target.value }))}
                            className="w-full px-2 py-1 text-sm border rounded resize-none"
                            rows={2}
                            placeholder="Add notes..."
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={saveEdit}
                            className="flex-1 bg-green-500 hover:bg-green-600 text-white text-xs py-1 px-2 rounded"
                          >
                            Save
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="flex-1 bg-gray-500 hover:bg-gray-600 text-white text-xs py-1 px-2 rounded"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="flex items-center gap-1">
                          <FileText className="w-3 h-3 text-blue-600" />
                          <span>{record.letters} letters</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Package className="w-3 h-3 text-blue-600" />
                          <span>{record.packages} packages</span>
                        </div>
                        {record.notes && (
                          <div className="col-span-2 mt-2">
                            <div className="text-xs text-gray-500 mb-1">Notes:</div>
                            <div className="text-xs text-gray-700 bg-white p-2 rounded border">
                              {record.notes}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {editingRecord !== record.id && (
                    <div className="space-y-2">
                      <motion.button
                        onClick={() => handleGenerateQR(record)}
                        disabled={loading[record.id]}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full btn-primary disabled:opacity-50 text-sm py-2 flex items-center justify-center gap-2"
                      >
                        <QrCode className="w-4 h-4" />
                        {loading[record.id] ? 'Generating...' : 'Generate QR Code'}
                      </motion.button>

                      <motion.button
                        onClick={() => handleScanLetter(record)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full btn-secondary text-sm py-2 flex items-center justify-center gap-2 mb-2"
                      >
                        <Camera className="w-4 h-4" />
                        Scan Letter
                      </motion.button>

                      <motion.button
                        onClick={() => generateWordDoc(record)}
                        disabled={docLoading[record.id]}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm py-2 flex items-center justify-center gap-2 mb-2 rounded-lg disabled:opacity-50"
                      >
                        <Download className="w-4 h-4" />
                        {docLoading[record.id] ? 'Generating DOC...' : 'Export as Word DOC'}
                      </motion.button>

                      {recordImages[record.id] && (
                        <motion.button
                          onClick={() => handleViewImage(record.id)}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="w-full bg-green-500 hover:bg-green-600 text-white text-sm py-2 flex items-center justify-center gap-2 mb-2 rounded-lg"
                        >
                          <Camera className="w-4 h-4" />
                          View Scanned Image
                        </motion.button>
                      )}

                      {qrCodes[record.id] && (
                        <div className="space-y-2">
                          <div className="bg-white p-3 rounded-lg border text-center">
                            <img
                              src={qrCodes[record.id]}
                              alt={`QR Code for ${record.name}`}
                              className="mx-auto w-24 h-24 border rounded"
                            />
                            <p className="text-xs text-gray-500 mt-1">QR Code Generated</p>
                            <p className="text-xs text-blue-600 mt-1 break-all">
                              Direct URL: {window.location.origin}/record/{record.id}
                            </p>
                          </div>
                        </div>
                      )}
                      <motion.button
                        onClick={() => navigate(`/record/${record.id}`)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm py-2 flex items-center justify-center gap-2 mb-2 rounded-lg"
                      >
                        <Eye className="w-4 h-4" />
                        View Record
                      </motion.button>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        <ScanLetterModal
          isOpen={scanModalOpen}
          onClose={() => setScanModalOpen(false)}
          recordId={selectedRecordForScan?.id}
          onImageSave={handleImageSave}
        />
      </div>
    </div>
  );
};

export default RecordsArea;