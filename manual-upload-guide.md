# Hướng dẫn Upload thủ công lên GitHub

## 📋 Thứ tự upload (quan trọng!)

### **Batch 1: Backend Files**
Vào GitHub repository → Add file → Upload files

**Files cần upload:**
- `backend/middleware/upload.js`
- `backend/routes/files.js`

**Commit message:** `feat: enhance file upload system - support more formats (images, video, audio)`

---

### **Batch 2: FileUpload Component**
**Files cần upload:**
- `frontend/src/components/FileUpload.js`

**Commit message:** `feat: upgrade FileUpload component - support 50MB, 10 files, more formats`

---

### **Batch 3: ImageGallery Component**
**Files cần upload:**
- `frontend/src/components/ImageGallery.js`

**Commit message:** `feat: add ImageGallery component - fullscreen viewer with zoom, rotate, keyboard nav`

---

### **Batch 4: ImagePreview Component**
**Files cần upload:**
- `frontend/src/components/ImagePreview.js`

**Commit message:** `feat: add ImagePreview component - smart file preview with thumbnails`

---

### **Batch 5: TaskBoard Integration**
**Files cần upload:**
- `frontend/src/pages/TasksBoard.js`

**Commit message:** `feat: integrate image support in TaskBoard - file upload, preview, real-time updates`

---

### **Batch 6: Profile Updates**
**Files cần upload:**
- `frontend/src/pages/Profile.js`

**Commit message:** `feat: add image support to Profile page`

---

### **Batch 7: Documentation**
**Files cần upload:**
- `IMAGE_SUPPORT_GUIDE.md`

**Commit message:** `docs: add comprehensive image support guide`

---

## 🎯 Lưu ý quan trọng:

1. **Upload từng batch một** - không upload tất cả cùng lúc
2. **Đợi mỗi batch hoàn thành** trước khi upload batch tiếp theo
3. **Sử dụng đúng commit message** như trên
4. **Kiểm tra file structure** - đảm bảo file được upload đúng thư mục

## 📁 File Structure cần duy trì:

```
Node_React_Mogo/
├── backend/
│   ├── middleware/
│   │   └── upload.js
│   └── routes/
│       └── files.js
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── FileUpload.js
│       │   ├── ImageGallery.js
│       │   └── ImagePreview.js
│       └── pages/
│           ├── TasksBoard.js
│           └── Profile.js
└── IMAGE_SUPPORT_GUIDE.md
```

## ⏱️ Ước tính thời gian:
- Mỗi batch: 3-5 phút
- Tổng thời gian: 20-30 phút