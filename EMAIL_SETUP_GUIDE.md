# 📧 Hướng dẫn cấu hình Email Notifications cho TaskFlow

## 📋 Tổng quan
TaskFlow sử dụng Nodemailer để gửi email notifications cho các sự kiện quan trọng như task assignment, payment received, task completion.

## 🚀 Bước 1: Chọn Email Provider

### Gmail (Khuyến nghị)
1. Tạo Gmail account hoặc sử dụng account hiện có
2. Bật 2-Factor Authentication
3. Tạo App Password:
   - Vào Google Account Settings
   - Security → 2-Step Verification → App passwords
   - Chọn "Mail" và "Other" → Nhập "TaskFlow"
   - Copy app password (16 ký tự)

### Outlook/Hotmail
```env
EMAIL_HOST=smtp-mail.outlook.com
EMAIL_PORT=587
EMAIL_SECURE=false
```

### Yahoo Mail
```env
EMAIL_HOST=smtp.mail.yahoo.com
EMAIL_PORT=587
EMAIL_SECURE=false
```

### Custom SMTP
Sử dụng SMTP server của hosting provider hoặc email service khác.

## ⚙️ Bước 2: Cấu hình Backend

Cập nhật file `backend/.env`:

```env
# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_16_character_app_password
EMAIL_FROM=your_email@gmail.com
EMAIL_FROM_NAME=TaskFlow

# Frontend URL (for email links)
FRONTEND_URL=http://localhost:3001

# Enable email notifications
EMAIL_ENABLED=true
```

### Ví dụ cấu hình Gmail:
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=taskflow.demo@gmail.com
EMAIL_PASS=abcd efgh ijkl mnop
EMAIL_FROM=taskflow.demo@gmail.com
EMAIL_FROM_NAME=TaskFlow - Freelance Manager
FRONTEND_URL=https://yourdomain.com
EMAIL_ENABLED=true
```

## 🧪 Bước 3: Test Email Configuration

### 1. Khởi động server
```bash
cd backend
npm start
```

### 2. Test qua API
```bash
# Test email connection
curl -X POST http://localhost:5000/api/notifications/email/test \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Check email status
curl -X GET http://localhost:5000/api/notifications/email/status \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 3. Test qua Frontend
1. Đăng nhập vào TaskFlow
2. Vào Settings → Notifications
3. Click "Test Email" button

## 📨 Bước 4: Email Templates

TaskFlow gửi các loại email sau:

### Welcome Email
- Gửi khi user đăng ký mới
- Chứa thông tin cơ bản và link đến dashboard

### Task Assignment
- Gửi cho freelancer khi được giao task mới
- Chứa thông tin task và link xem chi tiết

### Task Completion
- Gửi cho client khi freelancer hoàn thành task
- Chứa link để review và release payment

### Payment Received
- Gửi cho freelancer khi nhận được thanh toán
- Chứa thông tin số tiền và task

## 🔧 Bước 5: Customization

### Custom Email Templates
Chỉnh sửa file `backend/services/emailService.js`:

```javascript
generateTaskAssignedEmail(user, task, assignedBy) {
  const subject = `New Task: ${task.title}`;
  
  const html = `
    <h1>Hello ${user.name}!</h1>
    <p>You have been assigned a new task...</p>
    <!-- Custom HTML template -->
  `;
  
  return { subject, html, text };
}
```

### Email Styling
- Sử dụng inline CSS cho compatibility
- Test trên multiple email clients
- Responsive design cho mobile

## 🛡️ Bước 6: Security & Best Practices

### Environment Variables
```bash
# Không commit email credentials vào git
echo "*.env" >> .gitignore

# Sử dụng environment variables trên production
export EMAIL_USER=your_email@gmail.com
export EMAIL_PASS=your_app_password
```

### Rate Limiting
```javascript
// Implement rate limiting for email sending
const rateLimit = require('express-rate-limit');

const emailLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 emails per windowMs
  message: 'Too many emails sent, try again later'
});

app.use('/api/notifications/email', emailLimiter);
```

### Error Handling
- Log email errors securely
- Implement retry mechanism
- Fallback notifications (in-app)

## 📊 Bước 7: Monitoring

### Email Delivery Tracking
```javascript
// Track email delivery status
const result = await emailService.sendEmail({
  to: user.email,
  subject: 'Test Email',
  html: '<p>Test</p>'
});

console.log('Email sent:', result.messageId);
```

### Analytics
- Track email open rates (optional)
- Monitor bounce rates
- User engagement metrics

## 🚨 Troubleshooting

### Common Issues

**"Authentication failed"**
```bash
# Check credentials
echo $EMAIL_USER
echo $EMAIL_PASS

# Verify app password format (no spaces)
EMAIL_PASS=abcdefghijklmnop
```

**"Connection timeout"**
```bash
# Check firewall/network
telnet smtp.gmail.com 587

# Try different port
EMAIL_PORT=465
EMAIL_SECURE=true
```

**"Email not received"**
- Check spam folder
- Verify recipient email
- Check email provider limits

### Debug Commands
```bash
# Test SMTP connection
node -e "
const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransporter({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: 'your_email@gmail.com',
    pass: 'your_app_password'
  }
});
transporter.verify().then(console.log).catch(console.error);
"
```

## 🎯 Production Checklist

- [ ] Email credentials configured
- [ ] App passwords created (Gmail)
- [ ] FRONTEND_URL set to production domain
- [ ] EMAIL_ENABLED=true
- [ ] Test emails working
- [ ] Error logging implemented
- [ ] Rate limiting configured
- [ ] Monitoring set up
- [ ] Backup email service (optional)

## 📞 Support

### Email Service Providers
- **Gmail**: [App Passwords Guide](https://support.google.com/accounts/answer/185833)
- **Outlook**: [SMTP Settings](https://support.microsoft.com/en-us/office/pop-imap-and-smtp-settings-8361e398-8af4-4e97-b147-6c6c4ac95353)
- **SendGrid**: [SMTP Integration](https://sendgrid.com/docs/for-developers/sending-email/integrating-with-the-smtp-api/)

### TaskFlow Support
- Check server logs for email errors
- Verify network connectivity
- Test with different email providers

---

**⚠️ Lưu ý quan trọng:**
- Không bao giờ commit email credentials vào git
- Sử dụng app passwords thay vì account passwords
- Test thoroughly trước khi deploy production
- Monitor email delivery rates
- Implement fallback notifications