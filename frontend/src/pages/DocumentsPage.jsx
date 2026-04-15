import { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../store/authStore';
import { useUIStore } from '../store/uiStore';
import { documentService } from '../services/documentService';
import { formatFileSize, getDocIcon, formatRelativeTime, getCategoryIcon } from '../utils/dateUtils';
import {
  Upload, Search, Trash2, Download, FileText, X, Eye
} from 'lucide-react';

const DOC_CATEGORIES = [
  { value: 'all', label: 'All', icon: '📁' },
  { value: 'finance', label: 'Finance', icon: '💰' },
  { value: 'identity', label: 'Identity', icon: '🪪' },
  { value: 'education', label: 'Education', icon: '📚' },
  { value: 'medical', label: 'Medical', icon: '🏥' },
  { value: 'legal', label: 'Legal', icon: '⚖️' },
  { value: 'other', label: 'Other', icon: '📦' },
];

export default function DocumentsPage() {
  const { user } = useAuthStore();
  const { addToast } = useUIStore();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    loadDocuments();
  }, [categoryFilter]);

  async function loadDocuments() {
    try {
      setLoading(true);
      const data = await documentService.getDocuments({ category: categoryFilter, search });
      setDocuments(data);
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to load documents' });
    } finally {
      setLoading(false);
    }
  }

  async function handleUpload(files) {
    if (!files || files.length === 0) return;
    setUploading(true);
    
    try {
      for (const file of files) {
        // Check file size (10MB max)
        if (file.size > 10 * 1024 * 1024) {
          addToast({ type: 'warning', message: `${file.name} is too large (max 10MB)` });
          continue;
        }
        const doc = await documentService.uploadDocument(file, user.id);
        setDocuments(prev => [doc, ...prev]);
      }
      addToast({ type: 'success', message: `${files.length} document(s) uploaded! 📄` });
    } catch (err) {
      addToast({ type: 'error', message: 'Upload failed: ' + (err.message || 'Unknown error') });
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(doc) {
    try {
      await documentService.deleteDocument(doc.id, doc.storage_path);
      setDocuments(prev => prev.filter(d => d.id !== doc.id));
      addToast({ type: 'success', message: 'Document deleted' });
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to delete' });
    }
  }

  function handleDrag(e) {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    handleUpload(e.dataTransfer.files);
  }

  return (
    <div className="page-container animate-fade-in">
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
          <div>
            <h1>Documents</h1>
            <p>Upload and manage your important documents</p>
          </div>
          <button className="btn btn-primary btn-lg" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
            <Upload size={18} /> {uploading ? 'Uploading...' : 'Upload'}
          </button>
          <input ref={fileInputRef} type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
            style={{ display: 'none' }} onChange={(e) => handleUpload(e.target.files)} />
        </div>
      </div>

      {/* Upload Dropzone */}
      <div
        className={`dropzone ${dragActive ? 'active' : ''}`}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        style={{ marginBottom: 'var(--space-6)', cursor: 'pointer' }}
      >
        <div className="dropzone-icon">📤</div>
        <p><strong>Drag & drop</strong> files here, or <span style={{ color: 'var(--color-accent-light)' }}>browse</span></p>
        <p className="dropzone-hint">PDF, Images, Word, Excel — Max 10MB per file</p>
      </div>

      {/* Filters */}
      <div className="filter-chips" style={{ marginBottom: 'var(--space-4)' }}>
        {DOC_CATEGORIES.map(cat => (
          <button key={cat.value}
            className={`filter-chip ${categoryFilter === cat.value ? 'active' : ''}`}
            onClick={() => setCategoryFilter(cat.value)}
          >{cat.icon} {cat.label}</button>
        ))}
      </div>

      {/* Document Grid */}
      {loading ? (
        <div className="loader"><div className="loader-spinner" /></div>
      ) : documents.length > 0 ? (
        <div className="documents-grid">
          {documents.map((doc, i) => (
            <div key={doc.id} className="doc-card glass-card hover-lift"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <div className="doc-icon" style={{ background: 'var(--color-surface-1)' }}>
                {getDocIcon(doc.mime_type)}
              </div>
              <div className="doc-info">
                <div className="doc-name" title={doc.filename}>{doc.filename}</div>
                <div className="doc-meta">
                  <span>{formatFileSize(doc.file_size)}</span>
                  <span>•</span>
                  <span className={`badge badge-${doc.category}`}>{getCategoryIcon(doc.category)} {doc.category}</span>
                  <span>•</span>
                  <span>{formatRelativeTime(doc.created_at)}</span>
                </div>
                {doc.ai_summary && (
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)', marginTop: 'var(--space-1)' }}>
                    {doc.ai_summary}
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: 'var(--space-1)' }}>
                <button className="btn btn-ghost btn-icon" title="Delete"
                  onClick={() => handleDelete(doc)} style={{ color: 'var(--color-danger)' }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">📄</div>
          <h3>No documents yet</h3>
          <p>Upload your bills, IDs, receipts, or any important documents. AI will extract key information automatically.</p>
          <button className="btn btn-primary" onClick={() => fileInputRef.current?.click()}>
            <Upload size={16} /> Upload Document
          </button>
        </div>
      )}
    </div>
  );
}
