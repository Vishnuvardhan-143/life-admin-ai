import { supabase } from './supabaseClient';

/**
 * Document Service — Upload, retrieve, and manage documents
 */
export const documentService = {
  async getDocuments({ category, search } = {}) {
    let query = supabase
      .from('documents')
      .select('*')
      .order('created_at', { ascending: false });

    if (category && category !== 'all') {
      query = query.eq('category', category);
    }
    if (search) {
      query = query.or(`filename.ilike.%${search}%,ai_summary.ilike.%${search}%`);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  async getDocument(id) {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  async uploadDocument(file, userId) {
    // Upload to Supabase Storage
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/${Date.now()}-${file.name}`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('documents')
      .upload(fileName, file);

    if (uploadError) throw uploadError;

    // Create document record
    const { data, error } = await supabase
      .from('documents')
      .insert({
        user_id: userId,
        filename: file.name,
        storage_path: uploadData.path,
        mime_type: file.type,
        file_size: file.size,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteDocument(id, storagePath) {
    // Delete from storage
    if (storagePath) {
      await supabase.storage.from('documents').remove([storagePath]);
    }
    // Delete record
    const { error } = await supabase
      .from('documents')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },

  getDownloadUrl(storagePath) {
    const { data } = supabase.storage
      .from('documents')
      .getPublicUrl(storagePath);
    return data.publicUrl;
  },
};
