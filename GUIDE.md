# TaskFlow - Hướng dẫn sử dụng chi tiết

## 📋 Tổng quan hệ thống

TaskFlow là hệ thống quản lý công việc và thanh toán cho freelancer với các tính năng:
- **Authentication**: Đăng nhập/đăng ký với 2 vai trò (Client/Freelancer)
- **Kanban Board**: Quản lý task với drag & drop
- **Real-time Chat**: Trò chuyện trực tiếp giữa Client và Freelancer
- **Escrow Payment**: Hệ thống thanh toán an toàn
- **Reports**: Báo cáo và thống kê chi tiết

## 🔐 Tài khoản Demo

### Client (Người thuê)
- **Email**: client1@example.com
- **Password**: password123
- **Quyền**: Tạo task, thanh toán, giải ngân

### Freelancer (Người làm)
- **Email**: freelancer1@example.com  
- **Password**: password123
- **Quyền**: Nhận task, chat, cập nhật trạng thái

## 💬 Hệ thống Chat

### Ai có thể chat với ai?
- **Chat chỉ hoạt động giữa Client và Freelancer** của cùng một task
- Client (người tạo task) ↔ Freelancer (người được giao task)
- Đây là kênh liên lạc riêng tư để thảo luận về công việc

### Cách sử dụng Chat:
1. Vào trang "Bảng công việc" 
2. Nhấn nút "Chat" trên task bất kỳ
3. Cửa sổ chat sẽ hiện ở góc phải màn hình
4. Gõ tin nhắn và nhấn Enter hoặc nút gửi
5. Tin nhắn sẽ được gửi real-time cho người kia

## 💰 Hệ thống Thanh toán Escrow

### Quy trình thanh toán:
1. **Client tạo task** với số tiền cụ thể
2. **Client thanh toán** → Tiền được giữ trong escrow (trạng thái "Paid")
3. **Freelancer hoàn thành công việc** → Chuyển task sang "Done"
4. **Client kiểm tra và giải ngân** → Tiền được chuyển cho Freelancer (trạng thái "Released")

### Giải ngân để làm gì?
- **Giải ngân** là bước cuối trong quy trình escrow
- Khi Client hài lòng với kết quả, họ nhấn "Giải ngân"
- Tiền sẽ được chuyển từ escrow vào tài khoản Freelancer
- Đây là cách đảm bảo an toàn cho cả hai bên:
  - Client: Chỉ trả tiền khi hài lòng
  - Freelancer: Đảm bảo được trả tiền khi hoàn thành

## 🔧 Sửa lỗi Stripe Payment

### Lỗi hiện tại:
```
Missing value for Stripe(): apiKey should be a string
```

### Nguyên nhân:
- Chưa cấu hình Stripe API key trong file `.env`
- Đây là tính năng demo, cần thiết lập thực tế

### Cách sửa:
1. **Tạo tài khoản Stripe** tại https://stripe.com
2. **Lấy API keys** từ Stripe Dashboard
3. **Cập nhật file `backend/.env`**:
```env
STRIPE_SECRET_KEY=sk_test_your_actual_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
```
4. **Khởi động lại backend server**

### Sử dụng tạm thời:
- Hiện tại có thể dùng nút **"Mô phỏng"** để test thanh toán
- Nút này chỉ hiện trong development mode

## 🎯 Chức năng Mô phỏng

### Cách sử dụng:
1. Đăng nhập với tài khoản **Client**
2. Vào trang "Bảng công việc"
3. Tìm task có trạng thái thanh toán "Pending"
4. Nhấn nút **"Mô phỏng"** (màu tím)
5. Hệ thống sẽ tự động chuyển trạng thái thành "Paid"

### Lưu ý:
- Chỉ Client mới thấy nút này
- Chỉ hoạt động trong development mode
- Dùng để test workflow khi chưa có Stripe thực

## 📊 Trang Báo cáo

### Tính năng:
- **Thống kê tổng quan**: Số task, tỷ lệ hoàn thành, thu nhập/chi tiêu
- **Hoạt động gần đây**: Lịch sử cập nhật task
- **Lịch sử thanh toán**: Chi tiết các giao dịch
- **Xuất báo cáo**: Download dữ liệu dạng JSON

### Cách truy cập:
- Nhấn "Báo cáo" trên thanh điều hướng
- Yêu cầu đăng nhập

## 🆘 Trang Hỗ trợ

### Tính năng:
- **FAQ**: Câu hỏi thường gặp với tìm kiếm
- **Form liên hệ**: Gửi yêu cầu hỗ trợ
- **Thông tin liên hệ**: Email, hotline, live chat
- **Trạng thái hệ thống**: Monitoring các service

### Cách truy cập:
- Nhấn "Hỗ trợ" trên thanh điều hướng
- Không yêu cầu đăng nhập

## 🚀 Khởi động hệ thống

### Backend (Port 5000):
```bash
cd backend
npm install
npm run dev
```

### Frontend (Port 3001):
```bash
cd frontend
npm install
npm start
```

### MongoDB:
- Đảm bảo MongoDB đang chạy
- Chạy seeder để tạo dữ liệu mẫu:
```bash
cd backend
npm run seed:users
npm run seed:tasks
```

## 🔄 Workflow hoàn chỉnh

### Cho Client:
1. Đăng nhập → Vào "Bảng công việc"
2. Tạo task mới → Giao cho freelancer
3. Chat với freelancer để thảo luận
4. Thanh toán (hoặc mô phỏng) khi đồng ý
5. Theo dõi tiến độ qua Kanban board
6. Giải ngân khi hài lòng với kết quả
7. Xem báo cáo để theo dõi chi tiêu

### Cho Freelancer:
1. Đăng nhập → Vào "Bảng công việc"
2. Xem các task được giao
3. Chat với client để hiểu rõ yêu cầu
4. Kéo task qua "Đang làm" khi bắt đầu
5. Cập nhật tiến độ và chat thường xuyên
6. Kéo task sang "Hoàn thành" khi xong
7. Chờ client giải ngân
8. Xem báo cáo để theo dõi thu nhập

## 🛠️ Troubleshooting

### Lỗi thường gặp:

1. **"Unknown at rule @tailwind"**
   - Đã sửa: Cấu hình PostCSS và Tailwind CSS

2. **"Cannot connect to backend"**
   - Kiểm tra backend có chạy trên port 5000
   - Kiểm tra proxy trong frontend/package.json

3. **"Socket not connected"**
   - Khởi động lại cả frontend và backend
   - Kiểm tra CORS settings

4. **"Task not updating"**
   - Kiểm tra quyền user (chỉ creator hoặc assignee mới sửa được)
   - Refresh trang nếu cần

## 📝 Ghi chú phát triển

- **Environment**: Development mode
- **Database**: MongoDB local
- **Real-time**: Socket.IO
- **Payment**: Stripe (demo mode)
- **UI**: Tailwind CSS + Shadcn/UI
- **State**: React Context API

Hệ thống đã sẵn sàng để demo và phát triển thêm!