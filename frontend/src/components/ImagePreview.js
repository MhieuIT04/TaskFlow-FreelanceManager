import React, { useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { 
  Image as ImageIcon, 
  Play, 
  Volume2, 
  Eye, 
  Download,
  FileText,
  Archive,
  File
} from 'lucide-react';
import ImageGallery from './ImageGallery';

const getFileTypeInfo = (mimetype, filename) => {
  const ext = filename?.toLowerCase().split('.').pop() || '';
  
  if (mimetype?.startsWith('image/') || ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'tiff', 'tif', 'svg', 'ico'].includes(ext)) {
    return { type: 'image', icon: ImageIcon, color: 'bg-blue-100 text-blue-700' };
  }
  if (mimetype?.startsWith('video/') || ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm'].includes(ext)) {
    return { type: 'video', icon: Play, color: 'bg-purple-100 text-purple-700' };
  }
  if (mimetype?.startsWith('audio/') || ['mp3', 'wav', 'ogg', 'aac', 'flac'].includes(ext)) {
    return { type: 'audio', icon: Volume2, color: 'bg-green-100 text-green-700' };
  }
  if (mimetype?.includes('pdf') || mimetype?.includes('document') || mimetype?.includes('text') || ['pdf', 'doc', 'docx', 'txt', 'rtf'].includes(ext)) {
    return { type: 'document', icon: FileText, color: 'bg-orange-100 text-orange-700' };
  }
  if (mimetype?.includes('zip') || mimetype?.includes('rar') || ['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) {
    return { type: 'archive', icon: Archive, color: 'bg-gray-100 text-gray-700' };
  }
  
  return { type: 'file', icon: File, color: 'bg-gray-100 text-gray-700' };
};

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export default function ImagePreview({ 
  attachments = [], 
  maxPreview = 4,
  showDetails = true,
  className = ""
}) {
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);

  if (!attachments || attachments.length === 0) {
    return null;
  }

  // Separate images from other files
  const images = attachments.filter(file => {
    const fileInfo = getFileTypeInfo(file.mimetype, file.filename);
    return fileInfo.type === 'image';
  });

  const otherFiles = attachments.filter(file => {
    const fileInfo = getFileTypeInfo(file.mimetype, file.filename);
    return fileInfo.type !== 'image';
  });

  const handleImageClick = (index) => {
    setGalleryIndex(index);
    setGalleryOpen(true);
  };

  const handleDownload = (file) => {
    const link = document.createElement('a');
    link.href = file.url;
    link.download = file.originalName || file.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Image Previews */}
      {images.length > 0 && (
        <div>
          {showDetails && (
            <h4 className="text-sm font-medium text-foreground mb-2">
              Hình ảnh ({images.length})
            </h4>
          )}
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {images.slice(0, maxPreview).map((image, index) => (
              <Card 
                key={index}
                className="cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all overflow-hidden"
                onClick={() => handleImageClick(index)}
              >
                <CardContent className="p-0">
                  <div className="aspect-square relative overflow-hidden">
                    <img
                      src={image.url}
                      alt={image.originalName || image.filename}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                    />
                    <div className="absolute inset-0 bg-black/0 hover:bg-black/20 transition-colors duration-200 flex items-center justify-center">
                      <Eye className="w-6 h-6 text-white opacity-0 hover:opacity-100 transition-opacity duration-200" />
                    </div>
                  </div>
                  {showDetails && (
                    <div className="p-2">
                      <p className="text-xs text-muted-foreground truncate">
                        {image.originalName || image.filename}
                      </p>
                      {image.size && (
                        <Badge variant="outline" className="text-xs mt-1">
                          {formatFileSize(image.size)}
                        </Badge>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
            
            {images.length > maxPreview && (
              <Card 
                className="cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all"
                onClick={() => handleImageClick(maxPreview)}
              >
                <CardContent className="p-0">
                  <div className="aspect-square bg-muted flex flex-col items-center justify-center">
                    <ImageIcon className="w-8 h-8 text-muted-foreground mb-2" />
                    <span className="text-sm font-medium text-muted-foreground">
                      +{images.length - maxPreview}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      ảnh khác
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Other Files */}
      {otherFiles.length > 0 && (
        <div>
          {showDetails && (
            <h4 className="text-sm font-medium text-foreground mb-2">
              File đính kèm ({otherFiles.length})
            </h4>
          )}
          
          <div className="space-y-2">
            {otherFiles.map((file, index) => {
              const fileInfo = getFileTypeInfo(file.mimetype, file.filename);
              const IconComponent = fileInfo.icon;
              
              return (
                <Card key={index} className="hover:bg-muted/50 transition-colors">
                  <CardContent className="p-3">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded flex items-center justify-center ${fileInfo.color}`}>
                        <IconComponent className="w-5 h-5" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {file.originalName || file.filename}
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          {file.size && (
                            <Badge variant="outline" className="text-xs">
                              {formatFileSize(file.size)}
                            </Badge>
                          )}
                          <Badge variant="outline" className="text-xs">
                            {file.mimetype?.split('/')[1]?.toUpperCase() || 
                             file.filename?.split('.').pop()?.toUpperCase() || 'FILE'}
                          </Badge>
                          <Badge variant="outline" className={`text-xs ${fileInfo.color}`}>
                            {fileInfo.type.toUpperCase()}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDownload(file)}
                          className="h-8 w-8"
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Image Gallery Modal */}
      {galleryOpen && images.length > 0 && (
        <ImageGallery
          images={images}
          initialIndex={galleryIndex}
          onClose={() => setGalleryOpen(false)}
        />
      )}
    </div>
  );
}