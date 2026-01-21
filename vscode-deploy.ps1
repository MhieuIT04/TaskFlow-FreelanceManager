# VS Code Git Deploy Script
# Chạy trong VS Code Terminal (Ctrl + `)

Write-Host "🚀 Starting batch deployment from VS Code..." -ForegroundColor Green

# Function to stage, commit and push
function Deploy-Batch {
    param(
        [string[]]$Files,
        [string]$Message,
        [string]$BatchName
    )
    
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host "📦 $BatchName" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    
    # Stage files
    foreach ($file in $Files) {
        if (Test-Path $file) {
            git add $file
            Write-Host "✅ Staged: $file" -ForegroundColor Green
        } else {
            Write-Host "❌ File not found: $file" -ForegroundColor Red
        }
    }
    
    # Commit
    git commit -m $Message
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Committed: $Message" -ForegroundColor Green
    } else {
        Write-Host "❌ Commit failed" -ForegroundColor Red
        return $false
    }
    
    # Push
    git push origin main
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Pushed successfully!" -ForegroundColor Green
        Write-Host "🎉 $BatchName completed!" -ForegroundColor Yellow
        return $true
    } else {
        Write-Host "❌ Push failed" -ForegroundColor Red
        return $false
    }
}

# Batch 1: Backend Files
$batch1Files = @(
    "backend/middleware/upload.js",
    "backend/routes/files.js"
)
if (-not (Deploy-Batch -Files $batch1Files -Message "feat: enhance file upload system - support more formats (images, video, audio)" -BatchName "Backend File Upload System")) {
    Write-Host "❌ Deployment stopped at Batch 1" -ForegroundColor Red
    exit 1
}

Start-Sleep -Seconds 2

# Batch 2: FileUpload Component
$batch2Files = @("frontend/src/components/FileUpload.js")
if (-not (Deploy-Batch -Files $batch2Files -Message "feat: upgrade FileUpload component - support 50MB, 10 files, more formats" -BatchName "FileUpload Component")) {
    Write-Host "❌ Deployment stopped at Batch 2" -ForegroundColor Red
    exit 1
}

Start-Sleep -Seconds 2

# Batch 3: ImageGallery Component
$batch3Files = @("frontend/src/components/ImageGallery.js")
if (-not (Deploy-Batch -Files $batch3Files -Message "feat: add ImageGallery component - fullscreen viewer with zoom, rotate, keyboard nav" -BatchName "ImageGallery Component")) {
    Write-Host "❌ Deployment stopped at Batch 3" -ForegroundColor Red
    exit 1
}

Start-Sleep -Seconds 2

# Batch 4: ImagePreview Component
$batch4Files = @("frontend/src/components/ImagePreview.js")
if (-not (Deploy-Batch -Files $batch4Files -Message "feat: add ImagePreview component - smart file preview with thumbnails" -BatchName "ImagePreview Component")) {
    Write-Host "❌ Deployment stopped at Batch 4" -ForegroundColor Red
    exit 1
}

Start-Sleep -Seconds 2

# Batch 5: TaskBoard Integration
$batch5Files = @("frontend/src/pages/TasksBoard.js")
if (-not (Deploy-Batch -Files $batch5Files -Message "feat: integrate image support in TaskBoard - file upload, preview, real-time updates" -BatchName "TaskBoard Integration")) {
    Write-Host "❌ Deployment stopped at Batch 5" -ForegroundColor Red
    exit 1
}

Start-Sleep -Seconds 2

# Batch 6: Profile Updates
$batch6Files = @("frontend/src/pages/Profile.js")
if (-not (Deploy-Batch -Files $batch6Files -Message "feat: add image support to Profile page" -BatchName "Profile Updates")) {
    Write-Host "❌ Deployment stopped at Batch 6" -ForegroundColor Red
    exit 1
}

Start-Sleep -Seconds 2

# Batch 7: Documentation
$batch7Files = @("IMAGE_SUPPORT_GUIDE.md")
if (-not (Deploy-Batch -Files $batch7Files -Message "docs: add comprehensive image support guide" -BatchName "Documentation")) {
    Write-Host "❌ Deployment stopped at Batch 7" -ForegroundColor Red
    exit 1
}

Write-Host "`n🎉🎉🎉 ALL BATCHES COMPLETED SUCCESSFULLY! 🎉🎉🎉" -ForegroundColor Green
Write-Host "✨ Image support feature has been fully deployed to GitHub!" -ForegroundColor Yellow
Write-Host "`n📊 Summary:" -ForegroundColor Cyan
Write-Host "   • 7 batches deployed" -ForegroundColor White
Write-Host "   • Backend: Enhanced file upload system" -ForegroundColor White
Write-Host "   • Frontend: 3 new components + 2 updated pages" -ForegroundColor White
Write-Host "   • Documentation: Complete guide added" -ForegroundColor White
Write-Host "`n🔗 Check your repository: https://github.com/MiheuiIT04/Node_React_Mogo" -ForegroundColor Blue