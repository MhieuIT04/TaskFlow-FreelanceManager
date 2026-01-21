import React, { useState, useCallback } from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { 
  X, 
  ZoomIn, 
  Download, 
  RotateCw, 
  Move,
  ChevronLeft,
  ChevronRight,
  Grid3X3,
  Maximize2
} from 'lucide-react';

const ImageGallery = ({ images = [], onClose, initialIndex = 0 }) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [viewMode, setViewMode] = useState('single'); // 'single' or 'grid'

  const currentImage = images[currentIndex];

  const resetTransform = useCallback(() => {
    setZoom(1);
    setRotation(0);
    setPosition({ x: 0, y: 0 });
  }, []);

  const handlePrevious = useCallback(() => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
    resetTransform();
  }, [images.length, resetTransform]);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
    resetTransform();
  }, [images.length, resetTransform]);

  const handleMouseDown = (e) => {
    if (zoom > 1) {
      setIsDragging(true);
      setDragStart({
        x: e.clientX - position.x,
        y: e.clientY - position.y
      });
    }
  };

  const handleMouseMove = (e) => {
    if (isDragging && zoom > 1) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleDownload = () => {
    if (currentImage) {
      const link = document.createElement('a');
      link.href = currentImage.url;
      link.download = currentImage.originalName || currentImage.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const getImageType = (filename) => {
    const ext = filename.toLowerCase().split('.').pop();
    const rawFormats = ['cr2', 'crw', 'nef', 'arw', 'dng'];
    return rawFormats.includes(ext) ? 'RAW' : ext.toUpperCase();
  };

  // Keyboard navigation hook
  React.useEffect(() => {
    const handleKeyDown = (e) => {
      switch (e.key) {
        case 'Escape':
          onClose?.();
          break;
        case 'ArrowLeft':
          handlePrevious();
          break;
        case 'ArrowRight':
          handleNext();
          break;
        case '+':
        case '=':
          handleZoomIn();
          break;
        case '-':
          handleZoomOut();
          break;
        case 'r':
        case 'R':
          handleRotate();
          break;
        default:
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose, handlePrevious, handleNext, handleZoomIn, handleZoomOut, handleRotate]);

  if (!currentImage) return null;

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-black/50 backdrop-blur-sm">
        <div className="flex items-center space-x-4">
          <h3 className="text-white font-medium truncate max-w-md">
            {currentImage.originalName || currentImage.filename}
          </h3>
          <Badge variant="outline" className="text-white border-white/30">
            {currentIndex + 1} / {images.length}
          </Badge>
          <Badge variant="outline" className="text-white border-white/30">
            {getImageType(currentImage.filename)}
          </Badge>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setViewMode(viewMode === 'single' ? 'grid' : 'single')}
            className="text-white hover:bg-white/20"
          >
            {viewMode === 'single' ? <Grid3X3 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDownload}
            className="text-white hover:bg-white/20"
          >
            <Download className="w-5 h-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-white hover:bg-white/20"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {viewMode === 'single' ? (
        <>
          {/* Controls */}
          <div className="flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleZoomOut}
                disabled={zoom <= 0.1}
                className="text-white hover:bg-white/20"
              >
                <ZoomIn className="w-5 h-5 scale-x-[-1]" />
              </Button>
              <span className="text-white text-sm min-w-[60px] text-center">
                {Math.round(zoom * 100)}%
              </span>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleZoomIn}
                disabled={zoom >= 5}
                className="text-white hover:bg-white/20"
              >
                <ZoomIn className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleRotate}
                className="text-white hover:bg-white/20"
              >
                <RotateCw className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={resetTransform}
                className="text-white hover:bg-white/20"
              >
                <Move className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Image Display */}
          <div 
            className="flex-1 flex items-center justify-center overflow-hidden cursor-move"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <img
              src={currentImage.url}
              alt={currentImage.originalName || currentImage.filename}
              className="max-w-full max-h-full object-contain select-none"
              style={{
                transform: `scale(${zoom}) rotate(${rotation}deg) translate(${position.x / zoom}px, ${position.y / zoom}px)`,
                cursor: zoom > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default'
              }}
              draggable={false}
            />
          </div>

          {/* Navigation */}
          {images.length > 1 && (
            <>
              <Button
                variant="ghost"
                size="icon"
                onClick={handlePrevious}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white hover:bg-white/20 w-12 h-12"
              >
                <ChevronLeft className="w-8 h-8" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleNext}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white hover:bg-white/20 w-12 h-12"
              >
                <ChevronRight className="w-8 h-8" />
              </Button>
            </>
          )}

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="p-4 bg-black/50 backdrop-blur-sm">
              <div className="flex justify-center space-x-2 overflow-x-auto max-w-full">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setCurrentIndex(index);
                      resetTransform();
                    }}
                    className={`flex-shrink-0 w-16 h-16 rounded border-2 overflow-hidden ${
                      index === currentIndex ? 'border-white' : 'border-white/30'
                    }`}
                  >
                    <img
                      src={image.url}
                      alt={image.originalName || image.filename}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        /* Grid View */
        <div className="flex-1 p-4 overflow-auto">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {images.map((image, index) => (
              <Card 
                key={index}
                className="cursor-pointer hover:ring-2 hover:ring-white/50 transition-all"
                onClick={() => {
                  setCurrentIndex(index);
                  setViewMode('single');
                  resetTransform();
                }}
              >
                <CardContent className="p-2">
                  <div className="aspect-square overflow-hidden rounded">
                    <img
                      src={image.url}
                      alt={image.originalName || image.filename}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-xs text-white mt-2 truncate">
                    {image.originalName || image.filename}
                  </p>
                  <Badge variant="outline" className="text-xs mt-1 text-white border-white/30">
                    {getImageType(image.filename)}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Keyboard Navigation */}
      <div className="sr-only">
        Press Left/Right arrows to navigate, Escape to close, +/- to zoom
      </div>
    </div>
  );
};

export default ImageGallery;