// Initial business data
const initialBusinesses = [
  { id: '1', name: 'Bus 1', email: 'dannywright@thewo.org.uk' },
  { id: '2', name: 'Bus 2', email: 'issacthecat@outlook.com' }
];

// Initialize localStorage with default businesses if empty
if (typeof window !== 'undefined' && !localStorage.getItem('businesses')) {
  localStorage.setItem('businesses', JSON.stringify(initialBusinesses));
}

// Business management functions
export const getBusinesses = () => {
  if (typeof window === 'undefined') return initialBusinesses;
  try {
    return JSON.parse(localStorage.getItem('businesses')) || initialBusinesses;
  } catch {
    return initialBusinesses;
  }
};

export const addBusiness = (business) => {
  if (typeof window === 'undefined') return;
  const businesses = getBusinesses();
  businesses.push(business);
  localStorage.setItem('businesses', JSON.stringify(businesses));
};

export const removeBusiness = (id) => {
  if (typeof window === 'undefined') return;
  const businesses = getBusinesses().filter(b => b.id !== id);
  localStorage.setItem('businesses', JSON.stringify(businesses));
};

// Record management functions
export const getRecords = () => {
  if (typeof window === 'undefined') return [];
  try {
    const records = JSON.parse(localStorage.getItem('records')) || [];
    console.log('businessData: Retrieved records from localStorage:', records.length, 'records');
    console.log('businessData: Record IDs available:', records.map(r => r.id));
    return records;
  } catch (error) {
    console.error('businessData: Error retrieving records:', error);
    return [];
  }
};

export const addRecord = (record) => {
  if (typeof window === 'undefined') return;
  const records = getRecords();
  console.log('businessData: Adding new record with ID:', record.id);
  console.log('businessData: Current records before adding:', records.length);
  records.push(record);
  localStorage.setItem('records', JSON.stringify(records));
  console.log('businessData: Record added successfully. Total records:', records.length);
  console.log('businessData: New record can be accessed at URL: /scan/' + record.id);
};

// Enhanced addRecord with auto-email trigger
const originalAddRecord = addRecord;
export const addRecordWithEmail = async (record) => {
  // Add record to storage first
  originalAddRecord(record);

  // Trigger auto-email if email service is available
  try {
    // Dynamic import to avoid build errors if service doesn't exist
    const { default: emailService } = await import('../services/EmailService').catch(() => ({ default: null }));
    
    if (emailService && record.email) {
      console.log('📧 Triggering auto-email for new record:', record.id);

      // Queue email for processing (non-blocking)
      emailService.queueEmail({
        record,
        priority: 'high'
      });

      console.log('📧 Email queued successfully');
    }
  } catch (error) {
    console.warn('📧 Auto-email queueing failed:', error.message);
    // Don't throw error - record was saved successfully
  }
};

export const getRecordById = (id) => {
  const records = getRecords();
  return records.find(record => String(record.id).trim() === String(id).trim());
};

export const updateRecord = (updatedRecord) => {
  if (typeof window === 'undefined') return;
  const records = getRecords();
  const index = records.findIndex(r => String(r.id) === String(updatedRecord.id));
  console.log('businessData: Updating record at index:', index, 'for ID:', updatedRecord.id);
  if (index !== -1) {
    records[index] = updatedRecord;
    localStorage.setItem('records', JSON.stringify(records));
    console.log('businessData: Record updated successfully');
  } else {
    console.log('businessData: Record not found for update, ID:', updatedRecord.id);
  }
};