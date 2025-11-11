import { createClient } from '@supabase/supabase-js'

// Supabase configuration
const supabaseUrl = 'https://qlvstcbxjptqpsamdlpt.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFsdnN0Y2J4anB0cXBzYW1kbHB0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc0MTI5NTUsImV4cCI6MjA3Mjk4ODk1NX0.7ufhIHETNqlv9JMBRURfUeoIlVQrFWMW_Cw9JyBh31w'

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
})

// Helper function to test connection
export const testConnection = async () => {
  try {
    const { data, error } = await supabase
      .from('business_records')
      .select('count', { count: 'exact', head: true })
    
    if (error) {
      console.error('Supabase connection error:', error)
      return { connected: false, error: error.message }
    }
    
    console.log('Supabase connected successfully')
    return { connected: true, message: 'Connection successful' }
  } catch (err) {
    console.error('Connection test failed:', err)
    return { connected: false, error: err.message }
  }
}

// Helper function for authentication
export const getCurrentUser = async () => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error) {
      console.error('Error getting user:', error)
      return null
    }
    return user
  } catch (err) {
    console.error('Auth error:', err)
    return null
  }
}

// Helper function for database operations
export const handleDatabaseError = (error, operation = 'database operation') => {
  console.error(`Error during ${operation}:`, error)
  
  if (error.code === 'PGRST116') {
    return 'Table does not exist. Please check your database schema.'
  }
  
  if (error.code === '23505') {
    return 'This record already exists.'
  }
  
  if (error.code === '23503') {
    return 'Referenced record does not exist.'
  }
  
  return error.message || 'An unexpected error occurred.'
}

// Database operations for business records
export const insertBusinessRecord = async (recordData) => {
  try {
    const { data, error } = await supabase
      .from('business_records')
      .insert([
        {
          business: recordData.business,
          name: recordData.name,
          email: recordData.email,
          phone: recordData.phone || null,
          address: recordData.address || null,
          letters: recordData.letters || 0,
          packages: recordData.packages || 0,
          notes: recordData.notes || null,
          signature: recordData.signature || null,
          collectors: recordData.collectors || null
        }
      ])
      .select()
    
    if (error) {
      throw error
    }
    
    return { success: true, data: data[0] }
  } catch (error) {
    console.error('Error inserting business record:', error)
    return { success: false, error: handleDatabaseError(error, 'insert business record') }
  }
}

export const getBusinessRecords = async () => {
  try {
    const { data, error } = await supabase
      .from('business_records')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) {
      throw error
    }
    
    return { success: true, data }
  } catch (error) {
    console.error('Error fetching business records:', error)
    return { success: false, error: handleDatabaseError(error, 'fetch business records') }
  }
}

export const getBusinessRecordById = async (id) => {
  try {
    const { data, error } = await supabase
      .from('business_records')
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) {
      throw error
    }
    
    return { success: true, data }
  } catch (error) {
    console.error('Error fetching business record by ID:', error)
    return { success: false, error: handleDatabaseError(error, 'fetch business record by ID') }
  }
}

export const updateBusinessRecord = async (id, updateData) => {
  try {
    const { data, error } = await supabase
      .from('business_records')
      .update({
        ...updateData,
        last_updated: new Date().toISOString()
      })
      .eq('id', id)
      .select()
    
    if (error) {
      throw error
    }
    
    return { success: true, data: data[0] }
  } catch (error) {
    console.error('Error updating business record:', error)
    return { success: false, error: handleDatabaseError(error, 'update business record') }
  }
}

export const deleteBusinessRecord = async (id) => {
  try {
    const { error } = await supabase
      .from('business_records')
      .delete()
      .eq('id', id)
    
    if (error) {
      throw error
    }
    
    return { success: true }
  } catch (error) {
    console.error('Error deleting business record:', error)
    return { success: false, error: handleDatabaseError(error, 'delete business record') }
  }
}

// Export default client
export default supabase