import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { QrCode, Eye, Lock, Edit3, Link, Shield, Users, Settings } from 'lucide-react';
import { generateQRCode } from '../utils/qrUtils';

const QRCodeOptions = ({ record, onQRGenerated }) => {
  const [selectedOption, setSelectedOption] = useState('view');
  const [generatedQR, setGeneratedQR] = useState(null);
  const [loading, setLoading] = useState(false);

  const qrOptions = [
    {
      id: 'view',
      title: 'Public View Record',
      description: 'Anyone can view record details (read-only)',
      icon: Eye,
      color: 'bg-blue-500',
      hoverColor: 'hover:bg-blue-600',
      path: `/record/${record.id}`,
      security: 'Public Access',
      features: ['View business information', 'See delivery details', 'Read-only access', 'No editing capabilities']
    },
    {
      id: 'edit',
      title: 'Secure Edit Record',
      description: 'PIN-protected editing and signature capture',
      icon: Lock,
      color: 'bg-red-500',
      hoverColor: 'hover:bg-red-600',
      path: `/secure-scan/${record.id}`,
      security: 'PIN Protected (1996)',
      features: ['Edit delivery counts', 'Add/update notes', 'Digital signature capture', 'Secure access only']
    },
    {
      id: 'scan',
      title: 'Scanner Interface',
      description: 'Full editing interface with signature pad',
      icon: Edit3,
      color: 'bg-green-500',
      hoverColor: 'hover:bg-green-600',
      path: `/scan/${record.id}`,
      security: 'PIN Protected (1996)',
      features: ['Complete record editing', 'Signature capture', 'Notes management', 'Full access interface']
    },
    {
      id: 'admin',
      title: 'Admin Access',
      description: 'Administrative functions and bulk operations',
      icon: Settings,
      color: 'bg-purple-500',
      hoverColor: 'hover:bg-purple-600',
      path: `/admin?record=${record.id}`,
      security: 'Admin Only',
      features: ['Bulk operations', 'Record management', 'System settings', 'Advanced features']
    },
    {
      id: 'direct',
      title: 'Direct Link',
      description: 'Simple URL for sharing (no QR code)',
      icon: Link,
      color: 'bg-gray-500',
      hoverColor: 'hover:bg-gray-600',
      path: `/record/${record.id}`,
      security: 'Public URL',
      features: ['Shareable link', 'No QR generation', 'Direct access', 'Copy to clipboard']
    },
    {
      id: 'team',
      title: 'Team Access',
      description: 'Shared access for team members',
      icon: Users,
      color: 'bg-indigo-500',
      hoverColor: 'hover:bg-indigo-600',
      path: `/record/${record.id}?team=true`,
      security: 'Team Access',
      features: ['Team collaboration', 'Shared viewing', 'Comment system', 'Activity tracking']
    }
  ];

  const handleGenerateQR = async (option) => {
    setLoading(true);
    try {
      const baseUrl = window.location.origin;
      const fullUrl = `${baseUrl}${option.path}`;
      
      if (option.id === 'direct') {
        // For direct link, just copy to clipboard
        await navigator.clipboard.writeText(fullUrl);
        alert('Link copied to clipboard!');
        return;
      }

      const qrCodeUrl = await generateQRCode(record.id, option.path);
      setGeneratedQR({ ...option, qrCodeUrl, fullUrl });
      
      if (onQRGenerated) {
        onQRGenerated(qrCodeUrl, option);
      }
    } catch (error) {
      console.error('Error generating QR code:', error);
      alert('Error generating QR code');
    } finally {
      setLoading(false);
    }
  };

  const downloadQR = () => {
    if (generatedQR?.qrCodeUrl) {
      const link = document.createElement('a');
      link.href = generatedQR.qrCodeUrl;
      link.download = `qr-${generatedQR.id}-${record.id}.png`;
      link.click();
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">QR Code Options</h2>
        <p className="text-gray-600">Choose the type of access you want to provide</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {qrOptions.map((option) => {
          const IconComponent = option.icon;
          return (
            <motion.div
              key={option.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                selectedOption === option.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => setSelectedOption(option.id)}
            >
              <div className="flex items-start gap-3">
                <div className={`${option.color} text-white p-2 rounded-lg flex-shrink-0`}>
                  <IconComponent className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 mb-1">{option.title}</h3>
                  <p className="text-sm text-gray-600 mb-2">{option.description}</p>
                  <div className="flex items-center gap-1 mb-2">
                    <Shield className="w-3 h-3 text-gray-500" />
                    <span className="text-xs text-gray-500">{option.security}</span>
                  </div>
                  <ul className="text-xs text-gray-500 space-y-1">
                    {option.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-1">
                        <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {selectedOption && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border rounded-lg p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Generate {qrOptions.find(opt => opt.id === selectedOption)?.title}
            </h3>
            <motion.button
              onClick={() => handleGenerateQR(qrOptions.find(opt => opt.id === selectedOption))}
              disabled={loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`${qrOptions.find(opt => opt.id === selectedOption)?.color} ${qrOptions.find(opt => opt.id === selectedOption)?.hoverColor} text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50`}
            >
              <QrCode className="w-4 h-4" />
              {loading ? 'Generating...' : 'Generate QR Code'}
            </motion.button>
          </div>

          {generatedQR && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4"
            >
              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 mb-2">Generated QR Code</h4>
                  <div className="bg-white p-4 border rounded-lg text-center">
                    {generatedQR.qrCodeUrl ? (
                      <img
                        src={generatedQR.qrCodeUrl}
                        alt={`QR Code for ${generatedQR.title}`}
                        className="mx-auto w-48 h-48 border rounded"
                      />
                    ) : (
                      <div className="w-48 h-48 mx-auto bg-gray-100 rounded flex items-center justify-center">
                        <Link className="w-12 h-12 text-gray-400" />
                      </div>
                    )}
                  </div>
                  {generatedQR.qrCodeUrl && (
                    <motion.button
                      onClick={downloadQR}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full mt-3 bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg"
                    >
                      Download QR Code
                    </motion.button>
                  )}
                </div>
                
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 mb-2">Access Information</h4>
                  <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Direct URL:</label>
                      <div className="mt-1 p-2 bg-white border rounded text-sm font-mono break-all">
                        {generatedQR.fullUrl}
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-gray-700">Security Level:</label>
                      <div className="mt-1 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-600">{generatedQR.security}</span>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-gray-700">Features:</label>
                      <ul className="mt-1 text-sm text-gray-600 space-y-1">
                        {generatedQR.features.map((feature, index) => (
                          <li key={index} className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default QRCodeOptions;