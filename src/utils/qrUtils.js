import QRCode from 'qrcode';

const checkBrowserSupport = () => {
  try {
    if (typeof window === 'undefined') {
      console.warn('QR Utils: Running in non-browser environment');
      return false;
    }

    if (!window.location || !window.location.origin) {
      console.warn('QR Utils: window.location.origin not available');
      return false;
    }

    return true;
  } catch (error) {
    console.error('QR Utils: Browser compatibility check failed:', error);
    return false;
  }
};

const getBaseUrl = () => {
  try {
    if (checkBrowserSupport()) {
      const baseUrl = window.location.origin;
      console.log('QR Utils: Base URL detected:', baseUrl);
      return baseUrl;
    }

    const fallbackUrl = 'http://localhost:5173';
    console.warn('QR Utils: Using fallback URL:', fallbackUrl);
    return fallbackUrl;
  } catch (error) {
    console.error('QR Utils: Error getting base URL:', error);
    return 'http://localhost:5173';
  }
};

// QR Code generation with different link options
export const generateQRCode = async (recordId, customPath = null) => {
  try {
    console.log('QR Utils: Starting QR code generation for record ID:', recordId);
    console.log('QR Utils: Custom path:', customPath);

    if (!recordId) {
      throw new Error('Record ID is required for QR code generation');
    }

    if (!checkBrowserSupport()) {
      throw new Error('Browser environment not supported for QR code generation');
    }

    const baseUrl = getBaseUrl();

    // Determine the URL based on the custom path or default to record view
    let qrUrl;
    if (customPath) {
      qrUrl = customPath.startsWith('http') ? customPath : `${baseUrl}${customPath}`;
    } else {
      qrUrl = `${baseUrl}/record/${recordId}`;
    }

    console.log('QR Utils: Generating QR code for URL:', qrUrl);

    const qrOptions = {
      width: 256,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      },
      errorCorrectionLevel: 'M',
      type: 'image/png',
      quality: 0.92,
      rendererOpts: {
        quality: 0.92
      }
    };

    let qrCodeDataUrl;
    let attempts = 0;
    const maxAttempts = 3;

    while (attempts < maxAttempts) {
      try {
        attempts++;
        console.log(`QR Utils: Generation attempt ${attempts}/${maxAttempts}`);

        qrCodeDataUrl = await QRCode.toDataURL(qrUrl, qrOptions);

        if (!qrCodeDataUrl || !qrCodeDataUrl.startsWith('data:image')) {
          throw new Error('Invalid QR code data URL generated');
        }

        console.log('QR Utils: QR code generated successfully on attempt', attempts);
        console.log('QR Utils: Data URL length:', qrCodeDataUrl.length);
        console.log('QR Utils: Data URL preview:', qrCodeDataUrl.substring(0, 50) + '...');

        break;

      } catch (attemptError) {
        console.error(`QR Utils: Generation attempt ${attempts} failed:`, attemptError);

        if (attempts === maxAttempts) {
          throw new Error(`QR code generation failed after ${maxAttempts} attempts: ${attemptError.message}`);
        }

        await new Promise(resolve => setTimeout(resolve, 100 * attempts));
      }
    }

    return qrCodeDataUrl;

  } catch (error) {
    console.error('QR Utils: Critical error in generateQRCode:', error);
    console.error('QR Utils: Error stack:', error.stack);

    const errorDetails = {
      message: error.message,
      recordId: recordId,
      customPath: customPath,
      browserSupport: checkBrowserSupport(),
      baseUrl: getBaseUrl(),
      timestamp: new Date().toISOString()
    };

    console.error('QR Utils: Error details:', errorDetails);
    throw error;
  }
};

// Generate QR code for public record viewing
export const generatePublicViewQR = async (recordId) => {
  return await generateQRCode(recordId, `/record/${recordId}`);
};

// Generate QR code for secure editing
export const generateSecureEditQR = async (recordId) => {
  return await generateQRCode(recordId, `/secure-scan/${recordId}`);
};

// Generate QR code for scanner interface
export const generateScannerQR = async (recordId) => {
  return await generateQRCode(recordId, `/scan/${recordId}`);
};

// Generate QR code for admin access
export const generateAdminQR = async (recordId) => {
  return await generateQRCode(recordId, `/admin?record=${recordId}`);
};

// Generate QR code for team access
export const generateTeamQR = async (recordId) => {
  return await generateQRCode(recordId, `/record/${recordId}?team=true`);
};

export const sendEmailWithQR = async (email, qrCodeDataUrl, record) => {
  try {
    console.log('QR Utils: Preparing to send email to:', email);
    console.log('QR Utils: Record details:', {
      id: record?.id,
      business: record?.business,
      name: record?.name
    });
    console.log('QR Utils: QR code data available:', !!qrCodeDataUrl);

    if (!email || !qrCodeDataUrl || !record) {
      throw new Error('Missing required parameters for email sending');
    }

    console.log('QR Utils: Simulating email send process...');
    await new Promise(resolve => setTimeout(resolve, 1500));

    console.log('QR Utils: Email sent successfully (simulated)');
    return {
      success: true,
      messageId: `msg_${Date.now()}`,
      timestamp: new Date().toISOString()
    };

  } catch (error) {
    console.error('QR Utils: Error sending email:', error);
    throw error;
  }
};

export const getQRUrl = (recordId, accessType = 'view') => {
  try {
    const baseUrl = getBaseUrl();
    let url;

    switch (accessType) {
      case 'edit':
      case 'secure':
        url = `${baseUrl}/secure-scan/${recordId}`;
        break;
      case 'scan':
        url = `${baseUrl}/scan/${recordId}`;
        break;
      case 'admin':
        url = `${baseUrl}/admin?record=${recordId}`;
        break;
      case 'team':
        url = `${baseUrl}/record/${recordId}?team=true`;
        break;
      case 'view':
      default:
        url = `${baseUrl}/record/${recordId}`;
        break;
    }

    console.log('QR Utils: Generated QR URL:', url);
    return url;
  } catch (error) {
    console.error('QR Utils: Error generating QR URL:', error);
    return `http://localhost:5173/record/${recordId}`;
  }
};

export const getSecureQRUrl = (recordId) => {
  return getQRUrl(recordId, 'secure');
};

export const testQRGeneration = async () => {
  try {
    console.log('QR Utils: Running QR generation test...');

    const testRecordId = 'test-' + Date.now();
    const testQR = await generateQRCode(testRecordId);

    console.log('QR Utils: Test successful!');
    console.log('QR Utils: Test QR code length:', testQR.length);

    return {
      success: true,
      recordId: testRecordId,
      qrLength: testQR.length
    };

  } catch (error) {
    console.error('QR Utils: Test failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// QR Code link options configuration
export const QR_LINK_OPTIONS = {
  VIEW: {
    id: 'view',
    title: 'Public View Record',
    path: (recordId) => `/record/${recordId}`,
    description: 'Anyone can view record details (read-only)',
    security: 'Public Access'
  },
  SECURE_EDIT: {
    id: 'secure-edit',
    title: 'Secure Edit Record',
    path: (recordId) => `/secure-scan/${recordId}`,
    description: 'PIN-protected editing and signature capture',
    security: 'PIN Protected'
  },
  SCANNER: {
    id: 'scanner',
    title: 'Scanner Interface',
    path: (recordId) => `/scan/${recordId}`,
    description: 'Full editing interface with signature pad',
    security: 'PIN Protected'
  },
  ADMIN: {
    id: 'admin',
    title: 'Admin Access',
    path: (recordId) => `/admin?record=${recordId}`,
    description: 'Administrative functions and bulk operations',
    security: 'Admin Only'
  },
  TEAM: {
    id: 'team',
    title: 'Team Access',
    path: (recordId) => `/record/${recordId}?team=true`,
    description: 'Shared access for team members',
    security: 'Team Access'
  }
};

export { checkBrowserSupport };