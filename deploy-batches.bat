@echo off
echo Starting batch deployment to GitHub...

echo.
echo ========================================
echo Batch 1: Backend File Upload System
echo ========================================
git add backend/middleware/upload.js
git add backend/routes/files.js
git commit -m "feat: enhance file upload system - support more formats (images, video, audio)"
git push origin main
if %errorlevel% neq 0 (
    echo ERROR: Failed to push batch 1
    pause
    exit /b 1
)
echo Batch 1 completed successfully!

echo.
echo ========================================
echo Batch 2: Frontend FileUpload Component
echo ========================================
git add frontend/src/components/FileUpload.js
git commit -m "feat: upgrade FileUpload component - support 50MB, 10 files, more formats"
git push origin main
if %errorlevel% neq 0 (
    echo ERROR: Failed to push batch 2
    pause
    exit /b 1
)
echo Batch 2 completed successfully!

echo.
echo ========================================
echo Batch 3: ImageGallery Component
echo ========================================
git add frontend/src/components/ImageGallery.js
git commit -m "feat: add ImageGallery component - fullscreen viewer with zoom, rotate, keyboard nav"
git push origin main
if %errorlevel% neq 0 (
    echo ERROR: Failed to push batch 3
    pause
    exit /b 1
)
echo Batch 3 completed successfully!

echo.
echo ========================================
echo Batch 4: ImagePreview Component
echo ========================================
git add frontend/src/components/ImagePreview.js
git commit -m "feat: add ImagePreview component - smart file preview with thumbnails"
git push origin main
if %errorlevel% neq 0 (
    echo ERROR: Failed to push batch 4
    pause
    exit /b 1
)
echo Batch 4 completed successfully!

echo.
echo ========================================
echo Batch 5: TaskBoard Integration
echo ========================================
git add frontend/src/pages/TasksBoard.js
git commit -m "feat: integrate image support in TaskBoard - file upload, preview, real-time updates"
git push origin main
if %errorlevel% neq 0 (
    echo ERROR: Failed to push batch 5
    pause
    exit /b 1
)
echo Batch 5 completed successfully!

echo.
echo ========================================
echo Batch 6: Profile Updates
echo ========================================
git add frontend/src/pages/Profile.js
git commit -m "feat: add image support to Profile page"
git push origin main
if %errorlevel% neq 0 (
    echo ERROR: Failed to push batch 6
    pause
    exit /b 1
)
echo Batch 6 completed successfully!

echo.
echo ========================================
echo Batch 7: Documentation
echo ========================================
git add IMAGE_SUPPORT_GUIDE.md
git commit -m "docs: add comprehensive image support guide"
git push origin main
if %errorlevel% neq 0 (
    echo ERROR: Failed to push batch 7
    pause
    exit /b 1
)
echo Batch 7 completed successfully!

echo.
echo ========================================
echo ALL BATCHES COMPLETED SUCCESSFULLY!
echo ========================================
echo Image support feature has been fully deployed to GitHub.
echo.
pause