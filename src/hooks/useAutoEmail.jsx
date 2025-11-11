import { useCallback, useEffect, useState } from 'react';
import emailService from '../services/EmailService';
import { generateQRCode } from '../utils/qrUtils';

// Custom hook for automated email functionality
const useAutoEmail = () => {
  const [emailStatus, setEmailStatus] = useState({
    enabled: true,
    sending: false,
    lastSent: null,
    error: null
  });

  // Update email status from service
  const updateStatus = useCallback(() => {
    const serviceStatus = emailService.getStatus();
    setEmailStatus(prev => ({
      ...prev,
      enabled: serviceStatus.enabled,
      queueLength: serviceStatus.queueLength,
      processing: serviceStatus.processing
    }));
  }, []);

  // Auto-send email when record is created
  const autoSendEmail = useCallback(async (record, options = {}) => {
    if (!emailStatus.enabled) {
      console.log('🔇 Auto-email disabled, skipping notification');
      return { success: false, reason: 'Auto-email disabled' };
    }

    setEmailStatus(prev => ({ ...prev, sending: true, error: null }));

    try {
      console.log('📧 Auto-sending email for record:', record.id);
      
      let qrCodeUrl = null;
      
      // Generate QR code if requested
      if (options.includeQR !== false) {
        try {
          console.log('📱 Generating QR code for email...');
          qrCodeUrl = await generateQRCode(record.id);
          console.log('📱 QR code generated successfully');
        } catch (qrError) {
          console.warn('📱 QR code generation failed, sending email without QR:', qrError.message);
        }
      }

      // Send email notification
      const result = await emailService.sendRecordNotification(record, qrCodeUrl);
      
      setEmailStatus(prev => ({
        ...prev,
        sending: false,
        lastSent: new Date().toISOString(),
        error: null
      }));

      console.log('✅ Auto-email sent successfully');
      return result;
      
    } catch (error) {
      console.error('❌ Auto-email failed:', error);
      
      setEmailStatus(prev => ({
        ...prev,
        sending: false,
        error: error.message
      }));
      
      throw error;
    }
  }, [emailStatus.enabled]);

  // Queue email for later processing
  const queueEmail = useCallback((record, options = {}) => {
    console.log('📧 Queueing email for record:', record.id);
    
    emailService.queueEmail({
      record,
      qrCodeUrl: options.qrCodeUrl || null,
      priority: options.priority || 'normal'
    });
    
    updateStatus();
  }, [updateStatus]);

  // Toggle email service
  const toggleEmailService = useCallback((enabled) => {
    emailService.setEnabled(enabled);
    setEmailStatus(prev => ({ ...prev, enabled }));
    console.log('📧 Email service', enabled ? 'enabled' : 'disabled');
  }, []);

  // Send test email
  const sendTestEmail = useCallback(async (testEmail = 'test@example.com') => {
    const testRecord = {
      id: `test-${Date.now()}`,
      business: 'Test Business',
      email: testEmail,
      letters: 5,
      packages: 2,
      notes: 'This is a test email from the QR Business Tracker system.',
      timestamp: new Date().toISOString(),
      collectors: [{ name: 'Test Collector' }]
    };

    try {
      const result = await autoSendEmail(testRecord, { includeQR: true });
      console.log('📧 Test email sent successfully');
      return result;
    } catch (error) {
      console.error('📧 Test email failed:', error);
      throw error;
    }
  }, [autoSendEmail]);

  // Get email statistics
  const getEmailStats = useCallback(() => {
    const serviceStatus = emailService.getStatus();
    return {
      ...emailStatus,
      ...serviceStatus,
      lastSentFormatted: emailStatus.lastSent 
        ? new Date(emailStatus.lastSent).toLocaleString()
        : 'Never'
    };
  }, [emailStatus]);

  // Update status on mount and periodically
  useEffect(() => {
    updateStatus();
    
    const interval = setInterval(updateStatus, 5000); // Update every 5 seconds
    
    return () => clearInterval(interval);
  }, [updateStatus]);

  return {
    // Status
    emailStatus: getEmailStats(),
    
    // Actions
    autoSendEmail,
    queueEmail,
    toggleEmailService,
    sendTestEmail,
    
    // Utilities
    updateStatus,
    isEnabled: emailStatus.enabled,
    isSending: emailStatus.sending,
    hasError: !!emailStatus.error
  };
};

export default useAutoEmail;