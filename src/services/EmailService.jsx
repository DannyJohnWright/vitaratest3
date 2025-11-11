// Email service for automated notifications
class EmailService {
  constructor() {
    this.isEnabled = true;
    this.emailQueue = [];
    this.processingQueue = false;
  }

  // Mock email configuration (in production, use actual email service)
  async configure(config = {}) {
    this.config = {
      host: config.host || 'smtp.gmail.com',
      port: config.port || 587,
      secure: config.secure || false,
      auth: {
        user: config.user || 'your-email@gmail.com',
        pass: config.pass || 'your-app-password'
      },
      ...config
    };
    
    console.log('Email service configured:', this.config.host);
    return true;
  }

  // Generate email content for business record
  generateEmailContent(record, qrCodeUrl) {
    const formatDateTime = (timestamp) => {
      const date = new Date(timestamp);
      return {
        date: date.toLocaleDateString('en-GB'),
        time: date.toLocaleTimeString('en-GB', { hour12: false })
      };
    };

    const dateTime = formatDateTime(record.timestamp);
    
    return {
      subject: `New Business Record - ${record.business} - ${dateTime.date}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
            .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
            .record-details { background: white; padding: 15px; border-radius: 6px; margin: 15px 0; }
            .qr-section { text-align: center; background: white; padding: 20px; border-radius: 6px; margin: 15px 0; }
            .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
            .label { font-weight: bold; color: #555; }
            .value { color: #333; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>📦 New Business Record Created</h2>
              <p>A new delivery record has been automatically generated</p>
            </div>
            
            <div class="content">
              <div class="record-details">
                <h3>📋 Record Information</h3>
                <p><span class="label">Record ID:</span> <span class="value">${record.id}</span></p>
                <p><span class="label">Business:</span> <span class="value">${record.business}</span></p>
                <p><span class="label">Email:</span> <span class="value">${record.email}</span></p>
                <p><span class="label">Date:</span> <span class="value">${dateTime.date}</span></p>
                <p><span class="label">Time:</span> <span class="value">${dateTime.time}</span></p>
              </div>
              
              <div class="record-details">
                <h3>📦 Delivery Details</h3>
                <p><span class="label">Letters:</span> <span class="value">${record.letters || 0}</span></p>
                <p><span class="label">Packages:</span> <span class="value">${record.packages || 0}</span></p>
                ${record.collectors && record.collectors.length > 0 ? `
                  <p><span class="label">Collectors:</span></p>
                  <ul>
                    ${record.collectors.map(collector => `<li>${collector.name || collector}</li>`).join('')}
                  </ul>
                ` : ''}
                ${record.notes ? `<p><span class="label">Notes:</span> <span class="value">${record.notes}</span></p>` : ''}
              </div>
              
              ${qrCodeUrl ? `
                <div class="qr-section">
                  <h3>📱 QR Code Access</h3>
                  <p>Scan this QR code to view the complete record:</p>
                  <img src="${qrCodeUrl}" alt="QR Code" style="max-width: 200px; border: 2px solid #ddd; border-radius: 8px;" />
                  <p style="font-size: 12px; color: #666; margin-top: 10px;">
                    Direct URL: ${window.location.origin}/record/${record.id}
                  </p>
                </div>
              ` : ''}
            </div>
            
            <div class="footer">
              <p>This is an automated notification from the QR Business Tracker system.</p>
              <p>Generated on ${new Date().toLocaleString()}</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
New Business Record Created

Record ID: ${record.id}
Business: ${record.business}
Email: ${record.email}
Date: ${dateTime.date}
Time: ${dateTime.time}

Delivery Details:
Letters: ${record.letters || 0}
Packages: ${record.packages || 0}
${record.collectors && record.collectors.length > 0 ? `Collectors: ${record.collectors.map(c => c.name || c).join(', ')}` : ''}
${record.notes ? `Notes: ${record.notes}` : ''}

${qrCodeUrl ? `View Record: ${window.location.origin}/record/${record.id}` : ''}

This is an automated notification from the QR Business Tracker system.
      `
    };
  }

  // Send email (mock implementation)
  async sendEmail(to, subject, content, attachments = []) {
    try {
      console.log('📧 Sending automated email...');
      console.log('To:', to);
      console.log('Subject:', subject);
      
      // Simulate email sending delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // In production, replace this with actual email service:
      // const transporter = nodemailer.createTransporter(this.config);
      // await transporter.sendMail({ to, subject, html: content.html, text: content.text, attachments });
      
      console.log('✅ Email sent successfully to:', to);
      return { success: true, messageId: `mock-${Date.now()}` };
    } catch (error) {
      console.error('❌ Email sending failed:', error);
      throw error;
    }
  }

  // Send business record notification
  async sendRecordNotification(record, qrCodeUrl = null) {
    if (!this.isEnabled) {
      console.log('📧 Email service disabled, skipping notification');
      return { success: false, reason: 'Service disabled' };
    }

    if (!record.email) {
      console.log('📧 No email address provided, skipping notification');
      return { success: false, reason: 'No email address' };
    }

    try {
      const emailContent = this.generateEmailContent(record, qrCodeUrl);
      const result = await this.sendEmail(
        record.email,
        emailContent.subject,
        emailContent
      );
      
      console.log('📧 Record notification sent successfully');
      return result;
    } catch (error) {
      console.error('📧 Failed to send record notification:', error);
      throw error;
    }
  }

  // Queue email for batch processing
  queueEmail(emailData) {
    this.emailQueue.push({
      ...emailData,
      timestamp: Date.now(),
      attempts: 0
    });
    
    if (!this.processingQueue) {
      this.processQueue();
    }
  }

  // Process email queue
  async processQueue() {
    if (this.processingQueue || this.emailQueue.length === 0) return;
    
    this.processingQueue = true;
    console.log('📧 Processing email queue:', this.emailQueue.length, 'emails');
    
    while (this.emailQueue.length > 0) {
      const emailData = this.emailQueue.shift();
      
      try {
        await this.sendRecordNotification(emailData.record, emailData.qrCodeUrl);
        console.log('📧 Queue: Email processed successfully');
      } catch (error) {
        console.error('📧 Queue: Email failed, attempts:', emailData.attempts + 1);
        
        // Retry logic
        if (emailData.attempts < 3) {
          emailData.attempts++;
          this.emailQueue.push(emailData);
        } else {
          console.error('📧 Queue: Email permanently failed after 3 attempts');
        }
      }
      
      // Small delay between emails
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    this.processingQueue = false;
    console.log('📧 Email queue processing completed');
  }

  // Enable/disable email service
  setEnabled(enabled) {
    this.isEnabled = enabled;
    console.log('📧 Email service', enabled ? 'enabled' : 'disabled');
  }

  // Get service status
  getStatus() {
    return {
      enabled: this.isEnabled,
      queueLength: this.emailQueue.length,
      processing: this.processingQueue,
      configured: !!this.config
    };
  }
}

// Create singleton instance
const emailService = new EmailService();

// Auto-configure with default settings
emailService.configure();

export default emailService;