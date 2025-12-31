import { useState, useEffect, useRef } from 'react';
import { 
  FileText, 
  Search, 
  FolderOpen, 
  Eye,
  Clock,
  Star,
  X,
  FileSpreadsheet,
  FileImage,
  File
} from 'lucide-react';
// @ts-ignore
import { useAuth } from '@/contexts/AuthContext';
// @ts-ignore
import { Card } from '@/components/ui/card';
// @ts-ignore
import { getDocumentListApi } from '@/services/api';
// @ts-ignore
import { usePageHeader } from '@/contexts/PageHeaderContext';

interface DocumentItem {
  id: string;
  title: string;
  description: string;
  date: string;
  category: string;
  fileType: 'pdf' | 'excel' | 'image' | 'doc';
  fileSize: string;
  isNew?: boolean;
  isFavorite?: boolean;
  filePath?: string;
  docCode?: string;
}

interface ApiDocumentItem {
  SERVICE_ID: string;
  EFFDT: string;
  DIV_CODE: string;
  DOC_CODE: string;
  DOC_CONTENT: string;
  ORG_FILE_NM: string;
  DESCRIPTION: string;
  FILE_PATH: string;
  DOC_STATUS: string;
  ADD_PERSON_ID: string;
  ADD_DTTM: string;
  UPD_PERSON_ID: string;
  UPD_DTTM: string;
}

// File type icon mapping
const getFileIcon = (type: string) => {
  switch(type) {
    case 'pdf': return <FileText className="w-5 h-5" />;
    case 'excel': return <FileSpreadsheet className="w-5 h-5" />;
    case 'image': return <FileImage className="w-5 h-5" />;
    default: return <File className="w-5 h-5" />;
  }
};

// File type color mapping
const getFileColor = (type: string) => {
  switch(type) {
    case 'pdf': return 'bg-red-500';
    case 'excel': return 'bg-emerald-500';
    case 'image': return 'bg-purple-500';
    default: return 'bg-blue-500';
  }
};

// Get file type from file extension
const getFileTypeFromExtension = (fileName: string): 'pdf' | 'excel' | 'image' | 'doc' => {
  const ext = fileName.split('.').pop()?.toLowerCase();
  if (ext === 'pdf') return 'pdf';
  if (['xls', 'xlsx', 'csv'].includes(ext || '')) return 'excel';
  if (['jpg', 'jpeg', 'png', 'gif', 'bmp'].includes(ext || '')) return 'image';
  return 'doc';
};

// Format date from API
const formatDate = (dateStr: string): string => {
  if (!dateStr) return '';
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('vi-VN', { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit' 
    });
  } catch {
    return dateStr;
  }
};

// Map API document to DocumentItem
const mapApiDocumentToDocumentItem = (apiDoc: ApiDocumentItem): DocumentItem => {
  const fileType = getFileTypeFromExtension(apiDoc.ORG_FILE_NM);
  const fileSize = 'N/A'; // API doesn't provide file size
  
  return {
    id: apiDoc.DOC_CODE,
    title: apiDoc.DOC_CONTENT,
    description: apiDoc.DESCRIPTION || '',
    date: formatDate(apiDoc.EFFDT),
    category: apiDoc.DIV_CODE,
    fileType,
    fileSize,
    filePath: apiDoc.FILE_PATH,
    docCode: apiDoc.DOC_CODE,
    isNew: false, // Can be determined based on ADD_DTTM if needed
    isFavorite: false
  };
};

export default function Documents() {
  // @ts-ignore
  const { user } = useAuth();
  const { setHeaderConfig } = usePageHeader();
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Get SERVICE_ID from user or default to 'VJ'
        let serviceId = 'VJ';
        if (user) {
          try {
            const userArray = typeof user === 'string' ? JSON.parse(user) : user;
            if (Array.isArray(userArray) && userArray.length > 0) {
              const userData = userArray[0];
              serviceId = userData.SERVICE_ID || 'VJ';
            }
          } catch (parseError) {
            console.error('Error parsing user data:', parseError);
          }
        }

        const response = await getDocumentListApi(serviceId);

        if (response && response.success && response.data) {
          try {
            const documentArray = JSON.parse(response.data);
            if (Array.isArray(documentArray)) {
              const mappedDocuments = documentArray.map(mapApiDocumentToDocumentItem);
              setDocuments(mappedDocuments);
            } else {
              setDocuments([]);
              setError('Dữ liệu tài liệu không hợp lệ');
            }
          } catch (parseError) {
            console.error('Error parsing document data:', parseError);
            setError('Lỗi khi xử lý dữ liệu từ server');
            setDocuments([]);
          }
        } else {
          setError(response?.message || 'Không thể tải danh sách tài liệu');
          setDocuments([]);
        }
      } catch (err) {
        console.error('Error fetching documents:', err);
        setError('Đã xảy ra lỗi khi tải dữ liệu');
        setDocuments([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDocuments();
  }, [user]);

  // Filter documents
  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  // Set page header
  useEffect(() => {
    setHeaderConfig({
      title: 'Tài liệu & Thông báo',
      children: (
        <Card className="p-4 sm:p-6 bg-white dark:bg-black border-2 shadow-lg dark:shadow-gray-900/50" style={{ borderColor: '#0f005f' }}>
          <div className="flex items-center">
            <Search className="w-5 h-5 text-gray-400 mr-3" />
            <input
              ref={searchRef}
              type="text"
              placeholder="Tìm theo tiêu đề hoặc mô tả..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 bg-transparent text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none"
            />
            {searchTerm && (
              <button 
                onClick={() => { setSearchTerm(''); searchRef.current?.focus(); }}
                className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors ml-2"
              >
                <X className="w-4 h-4 text-gray-400" />
              </button>
            )}
          </div>
        </Card>
      )
    });

    return () => {
      setHeaderConfig(null);
    };
  }, [setHeaderConfig, searchTerm]);

  return (
    <div className="h-full w-full">
      <div className="container mx-auto px-4 h-full">
        <div className="max-w-4xl mx-auto h-full flex flex-col">
          {/* Content Area */}
          <div className="flex-1 pb-6">
            <Card className="p-4 sm:p-6 bg-white dark:bg-black">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <p className="text-gray-600 dark:text-gray-400">Đang tải...</p>
                </div>
              ) : error ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg mb-4">
                    {error}
                  </div>
                </div>
              ) : filteredDocuments.length > 0 ? (
                <div className="space-y-3">
                  {filteredDocuments.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer border border-gray-200 dark:border-gray-700"
                    >
                      {/* File Icon */}
                      <div className={`relative p-2.5 rounded-lg ${getFileColor(doc.fileType)} shadow`}>
                        <div className="text-white">
                          {getFileIcon(doc.fileType)}
                        </div>
                        {doc.isNew && (
                          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white" />
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-gray-800 dark:text-gray-100 truncate">
                            {doc.title}
                          </h3>
                          {doc.isFavorite && (
                            <Star className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0" />
                          )}
                        </div>
                        <p className="text-gray-500 dark:text-gray-400 text-sm truncate mt-0.5">
                          {doc.description}
                        </p>
                        <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {doc.date}
                          </span>
                          {/* <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded-md">
                            {doc.category}
                          </span> */}
                          {/* <span>{doc.fileSize}</span> */}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1">
                        {doc.filePath && (
                          <button 
                            onClick={() => {
                              // Construct full URL from FILE_PATH
                              const baseUrl = 'https://api.changshin.vn';
                              const filePath = doc.filePath || '';
                              const fileUrl = filePath.startsWith('http') 
                                ? filePath 
                                : `${baseUrl}${filePath.startsWith('/') ? filePath : '/' + filePath}`;
                              window.open(fileUrl, '_blank');
                            }}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors" 
                            title="Xem"
                          >
                            <Eye className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="p-4 bg-amber-100 dark:bg-amber-900/30 rounded-2xl mb-4">
                    <FolderOpen className="w-12 h-12 text-amber-500" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-2">
                    Không tìm thấy tài liệu phù hợp
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm max-w-xs">
                    Thử đổi từ khoá hoặc xoá bộ lọc tìm kiếm.
                  </p>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
