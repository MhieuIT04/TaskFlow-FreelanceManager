import React, { useState, useRef } from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { 
  Upload, 
  X, 
  File, 
  Image, 
  FileText, 
  Archive,
  AlertCircle,
  CheckCircle,
  Loader2
} from 'lucide-react';

const getFileIcon = (mimetype, filename) => {
  // Check by MIME type first
  if (mimetype.startsWith('image/')) return Image;
  if (mimetype.startsWith('video/')) return File; // You can add Video icon from lucide-react
  if (mimetype.startsWith('audio/')) return File; // You can add Music icon from lucide-react
  if (mimetype.includes('pdf') || mimetype.includes('document') || mimetype.includes('text') || mimetype.includes('presentation')) return FileText;
  if (mimetype.includes('zip') || mimetype.includes('rar') || mimetype.includes('7z') || mimetype.includes('tar') || mimetype.includes('gzip')) return Archive;
  
  // Fallback to file extension
  if (filename) {
    const ext = filename.toLowerCase().split('.').pop();
    const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'tiff', 'tif', 'svg', 'ico', 'cr2', 'crw', 'nef', 'arw', 'dng'];
    const videoExts = ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm'];
    const audioExts = ['mp3', 'wav', 'ogg', 'aac', 'flac'];
    const docExts = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv', 'rtf'];
    const archiveExts = ['zip', 'rar', '7z', 'tar', 'gz'];
    
    if (imageExts.includes(ext)) return Image;
    if (videoExts.includes(ext)) return File; // Video icon
    if (audioExts.includes(ext)) return File; // Music icon  
    if (docExts.includes(ext)) return FileText;
    if (archiveExts.includes(ext)) return Archive;
  }
  
  return File;
};

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export default function FileUpload({ 
  onUpload, 
  maxFiles = 10, 
  maxSize = 50 * 1024 * 1024, // 50MB
  accept = "image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.rtf,.zip,.rar,.7z,.tar,.gz",
  multiple = true,
  disabled = false,
  className = ""
}) {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [errors, setErrors] = useState([]);
  const fileInputRef = useRef(null);

  const validateFile = (file) => {
    const errors = [];
    
    // Check file size
    if (file.size > maxSize) {
      errors.push(`File "${file.name}" quá lớn. Kích thước tối đa: ${formatFileSize(maxSize)}`);
    }
    
    // Check file type (comprehensive validation)
    const allowedTypes = [
      // Images
      'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/bmp', 
      'image/tiff', 'image/tif', 'image/svg+xml', 'image/x-icon', 'image/vnd.microsoft.icon',
      'image/x-canon-cr2', 'image/x-canon-crw', 'image/x-nikon-nef', 'image/x-sony-arw', 'image/x-adobe-dng',
      // Documents
      'application/pdf', 'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'text/plain', 'text/csv', 'application/rtf',
      // Archives
      'application/zip', 'application/x-rar-compressed', 'application/x-7z-compressed',
      'application/x-tar', 'application/gzip',
      // Video
      'video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/flv', 'video/webm',
      // Audio
      'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/aac', 'audio/flac'
    ];
    
    // Also check by file extension as fallback
    const fileExt = file.name.toLowerCase().split('.').pop();
    const allowedExtensions = [
      // Images
      'jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'tiff', 'tif', 'svg', 'ico',
      'cr2', 'crw', 'nef', 'arw', 'dng',
      // Documents  
      'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv', 'rtf',
      // Archives
      'zip', 'rar', '7z', 'tar', 'gz',
      // Video
      'mp4', 'avi', 'mov', 'wmv', 'flv', 'webm',
      // Audio
      'mp3', 'wav', 'ogg', 'aac', 'flac'
    ];
    
    if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExt)) {
      errors.push(`File "${file.name}" có định dạng không được hỗ trợ. Hỗ trợ: hình ảnh, video, audio, tài liệu, nén`);
    }
    
    return errors;
  };

  const handleFileSelect = (selectedFiles) => {
    const fileArray = Array.from(selectedFiles);
    const newErrors = [];
    
    // Check total file count
    if (files.length + fileArray.length > maxFiles) {
      newErrors.push(`Chỉ được upload tối đa ${maxFiles} file`);
      setErrors(newErrors);
      return;
    }
    
    // Validate each file
    const validFiles = [];
    fileArray.forEach(file => {
      const fileErrors = validateFile(file);
      if (fileErrors.length === 0) {
        validFiles.push({
          file,
          id: Date.now() + Math.random(),
          name: file.name,
          size: file.size,
          type: file.type,
          preview: (file.type.startsWith('image/') && file.size < 5 * 1024 * 1024) ? URL.createObjectURL(file) : null // Only create preview for images under 5MB
        });
      } else {
        newErrors.push(...fileErrors);
      }
    });
    
    setFiles(prev => [...prev, ...validFiles]);
    setErrors(newErrors);
  };

  const removeFile = (fileId) => {
    setFiles(prev => {
      const updated = prev.filter(f => f.id !== fileId);
      // Clean up preview URLs
      const removed = prev.find(f => f.id === fileId);
      if (removed && removed.preview) {
        URL.revokeObjectURL(removed.preview);
      }
      return updated;
    });
  };

  const handleUpload = async () => {
    if (files.length === 0 || !onUpload) return;
    
    setUploading(true);
    setErrors([]);
    
    try {
      const formData = new FormData();
      files.forEach(fileObj => {
        formData.append('attachments', fileObj.file);
      });
      
      await onUpload(formData);
      
      // Clear files on successful upload
      files.forEach(fileObj => {
        if (fileObj.preview) {
          URL.revokeObjectURL(fileObj.preview);
        }
      });
      setFiles([]);
      
    } catch (error) {
      setErrors([error.message || 'Upload thất bại']);
    } finally {
      setUploading(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!disabled) setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    
    if (disabled) return;
    
    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles.length > 0) {
      handleFileSelect(droppedFiles);
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Upload Area */}
      <Card 
        className={`border-2 border-dashed transition-all duration-200 ${
          dragOver 
            ? 'border-primary bg-primary/5' 
            : disabled 
              ? 'border-muted bg-muted/20' 
              : 'border-muted-foreground/25 hover:border-primary/50'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <CardContent className="p-8 text-center">
          <div className="flex flex-col items-center space-y-4">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
              disabled ? 'bg-muted' : 'bg-primary/10'
            }`}>
              <Upload className={`w-8 h-8 ${disabled ? 'text-muted-foreground' : 'text-primary'}`} />
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {dragOver ? 'Thả file vào đây' : 'Upload file'}
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Kéo thả file hoặc click để chọn
              </p>
              <p className="text-xs text-muted-foreground">
                Hỗ trợ: Hình ảnh (JPG, PNG, GIF, WebP, BMP, TIFF, SVG...), Video, Audio, PDF, Word, Excel, PowerPoint, Text, ZIP • Tối đa {maxFiles} file • {formatFileSize(maxSize)} mỗi file
              </p>
            </div>
            
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled || uploading}
              className="mt-4"
            >
              <Upload className="w-4 h-4 mr-2" />
              Chọn file
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple={multiple}
        accept={accept}
        onChange={(e) => handleFileSelect(e.target.files)}
        className="hidden"
        disabled={disabled}
      />

      {/* Error Messages */}
      {errors.length > 0 && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardContent className="p-4">
            <div className="flex items-start space-x-2">
              <AlertCircle className="w-5 h-5 text-destructive mt-0.5" />
              <div className="flex-1">
                <h4 className="font-medium text-destructive mb-2">Lỗi upload:</h4>
                <ul className="text-sm text-destructive space-y-1">
                  {errors.map((error, index) => (
                    <li key={index}>• {error}</li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Selected Files */}
      {files.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-medium text-foreground">
                File đã chọn ({files.length}/{maxFiles})
              </h4>
              <Button
                onClick={handleUpload}
                disabled={uploading || files.length === 0}
                size="sm"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Đang upload...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload {files.length} file
                  </>
                )}
              </Button>
            </div>
            
            <div className="space-y-2">
              {files.map((fileObj) => {
                const IconComponent = getFileIcon(fileObj.type, fileObj.name);
                const isImage = fileObj.type.startsWith('image/');
                const isVideo = fileObj.type.startsWith('video/');
                const isAudio = fileObj.type.startsWith('audio/');
                
                return (
                  <div key={fileObj.id} className="flex items-center space-x-3 p-3 bg-muted/50 rounded-lg">
                    {fileObj.preview ? (
                      <img 
                        src={fileObj.preview} 
                        alt={fileObj.name}
                        className="w-10 h-10 object-cover rounded"
                      />
                    ) : (
                      <div className={`w-10 h-10 rounded flex items-center justify-center ${
                        isImage ? 'bg-blue-100' : 
                        isVideo ? 'bg-purple-100' : 
                        isAudio ? 'bg-green-100' : 
                        'bg-muted'
                      }`}>
                        <IconComponent className={`w-5 h-5 ${
                          isImage ? 'text-blue-600' : 
                          isVideo ? 'text-purple-600' : 
                          isAudio ? 'text-green-600' : 
                          'text-muted-foreground'
                        }`} />
                      </div>
                    )}
                    
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {fileObj.name}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge variant="outline" className="text-xs">
                          {formatFileSize(fileObj.size)}
                        </Badge>
                        <Badge variant={
                          isImage ? "default" : 
                          isVideo ? "secondary" : 
                          isAudio ? "outline" : 
                          "outline"
                        } className="text-xs">
                          {fileObj.type.split('/')[1]?.toUpperCase() || fileObj.name.split('.').pop()?.toUpperCase() || 'FILE'}
                        </Badge>
                        {isImage && (
                          <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700">
                            Hình ảnh
                          </Badge>
                        )}
                        {isVideo && (
                          <Badge variant="outline" className="text-xs bg-purple-50 text-purple-700">
                            Video
                          </Badge>
                        )}
                        {isAudio && (
                          <Badge variant="outline" className="text-xs bg-green-50 text-green-700">
                            Audio
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFile(fileObj.id)}
                      disabled={uploading}
                      className="h-8 w-8"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}