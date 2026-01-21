const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs');

class EmailService {
  constructor() {
    this.transporter = null;
    this.isConfigured = false;
    this.initializeTransporter();
  }

  initializeTransporter() {
    try {
      // Check if email is configured
      if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.warn('Email service not configured. Set EMAIL_HOST, EMAIL_USER, EMAIL_PASS in .env');
        return;
      }

      this.transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: parseInt(process.env.EMAIL_PORT) || 587,
        secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
        tls: {
          rejectUnauthorized: false
        }
      });

      this.isConfigured = true;
      console.log('Email service initialized successfully');
    } catch (error) {
      console.error('Failed to initialize email service:', error);
    }
  }

  async verifyConnection() {
    if (!this.isConfigured) {
      throw new Error('Email service not configured');
    }

    try {
      await this.transporter.verify();
      return true;
    } catch (error) {
      console.error('Email connection verification failed:', error);
      throw error;
    }
  }

  async sendEmail({ to, subject, html, text, attachments = [] }) {
    if (!this.isConfigured) {
      console.warn('Email service not configured, skipping email send');
      return { success: false, message: 'Email service not configured' };
    }

    try {
      const mailOptions = {
        from: `"${process.env.EMAIL_FROM_NAME || 'TaskFlow'}" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
        to,
        subject,
        html,
        text,
        attachments
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log('Email sent successfully:', result.messageId);
      return { success: true, messageId: result.messageId };
    } catch (error) {
      console.error('Failed to send email:', error);
      throw error;
    }
  }

  // Email Templates
  generateTaskAssignedEmail(user, task, assignedBy) {
    const subject = `Bạn đã được giao công việc mới: ${task.title}`;
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #8b5cf6, #3b82f6); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .task-card { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #8b5cf6; }
          .button { display: inline-block; background: #8b5cf6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎯 TaskFlow</h1>
            <h2>Công việc mới được giao</h2>
          </div>
          <div class="content">
            <p>Xin chào <strong>${user.name}</strong>,</p>
            <p>Bạn đã được giao một công việc mới bởi <strong>${assignedBy.name}</strong>.</p>
            
            <div class="task-card">
              <h3>${task.title}</h3>
              <p><strong>Mô tả:</strong> ${task.description || 'Không có mô tả'}</p>
              <p><strong>Trạng thái:</strong> ${task.status}</p>
              <p><strong>Thanh toán:</strong> $${task.paymentAmount || 0}</p>
              ${task.dueDate ? `<p><strong>Hạn chót:</strong> ${new Date(task.dueDate).toLocaleDateString('vi-VN')}</p>` : ''}
            </div>
            
            <p>Hãy đăng nhập vào TaskFlow để xem chi tiết và bắt đầu làm việc.</p>
            
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3001'}/tasks" class="button">
              Xem công việc
            </a>
            
            <p>Chúc bạn làm việc hiệu quả!</p>
          </div>
          <div class="footer">
            <p>Email này được gửi tự động từ TaskFlow. Vui lòng không trả lời email này.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
      Xin chào ${user.name},
      
      Bạn đã được giao một công việc mới: "${task.title}" bởi ${assignedBy.name}.
      
      Mô tả: ${task.description || 'Không có mô tả'}
      Trạng thái: ${task.status}
      Thanh toán: $${task.paymentAmount || 0}
      
      Hãy đăng nhập vào TaskFlow để xem chi tiết: ${process.env.FRONTEND_URL || 'http://localhost:3001'}/tasks
      
      Trân trọng,
      TaskFlow Team
    `;

    return { subject, html, text };
  }

  generatePaymentReceivedEmail(user, task, amount) {
    const subject = `Thanh toán đã nhận: $${amount} cho "${task.title}"`;
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f0fdf4; padding: 30px; border-radius: 0 0 8px 8px; }
          .amount { background: white; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0; border: 2px solid #10b981; }
          .button { display: inline-block; background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>💰 TaskFlow</h1>
            <h2>Thanh toán đã nhận</h2>
          </div>
          <div class="content">
            <p>Xin chào <strong>${user.name}</strong>,</p>
            <p>Chúc mừng! Bạn đã nhận được thanh toán cho công việc đã hoàn thành.</p>
            
            <div class="amount">
              <h2 style="color: #10b981; margin: 0;">$${amount}</h2>
              <p style="margin: 10px 0 0 0;">cho công việc: <strong>${task.title}</strong></p>
            </div>
            
            <p>Tiền đã được chuyển vào tài khoản của bạn. Bạn có thể kiểm tra số dư trong phần báo cáo.</p>
            
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3001'}/reports" class="button">
              Xem báo cáo
            </a>
            
            <p>Cảm ơn bạn đã sử dụng TaskFlow!</p>
          </div>
          <div class="footer">
            <p>Email này được gửi tự động từ TaskFlow. Vui lòng không trả lời email này.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
      Xin chào ${user.name},
      
      Chúc mừng! Bạn đã nhận được thanh toán $${amount} cho công việc "${task.title}".
      
      Tiền đã được chuyển vào tài khoản của bạn. Kiểm tra báo cáo tại: ${process.env.FRONTEND_URL || 'http://localhost:3001'}/reports
      
      Cảm ơn bạn đã sử dụng TaskFlow!
      
      Trân trọng,
      TaskFlow Team
    `;

    return { subject, html, text };
  }

  generateTaskCompletedEmail(user, task, freelancer) {
    const subject = `Công việc đã hoàn thành: ${task.title}`;
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #eff6ff; padding: 30px; border-radius: 0 0 8px 8px; }
          .task-card { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ TaskFlow</h1>
            <h2>Công việc hoàn thành</h2>
          </div>
          <div class="content">
            <p>Xin chào <strong>${user.name}</strong>,</p>
            <p>Freelancer <strong>${freelancer.name}</strong> đã hoàn thành công việc của bạn.</p>
            
            <div class="task-card">
              <h3>${task.title}</h3>
              <p><strong>Freelancer:</strong> ${freelancer.name}</p>
              <p><strong>Hoàn thành lúc:</strong> ${new Date().toLocaleString('vi-VN')}</p>
              <p><strong>Thanh toán:</strong> $${task.paymentAmount || 0}</p>
            </div>
            
            <p>Hãy kiểm tra kết quả và giải ngân thanh toán nếu bạn hài lòng với công việc.</p>
            
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3001'}/tasks" class="button">
              Xem và giải ngân
            </a>
            
            <p>Cảm ơn bạn đã sử dụng TaskFlow!</p>
          </div>
          <div class="footer">
            <p>Email này được gửi tự động từ TaskFlow. Vui lòng không trả lời email này.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
      Xin chào ${user.name},
      
      Freelancer ${freelancer.name} đã hoàn thành công việc "${task.title}".
      
      Hãy kiểm tra kết quả và giải ngân thanh toán tại: ${process.env.FRONTEND_URL || 'http://localhost:3001'}/tasks
      
      Cảm ơn bạn đã sử dụng TaskFlow!
      
      Trân trọng,
      TaskFlow Team
    `;

    return { subject, html, text };
  }

  // Main notification methods
  async sendTaskAssignedNotification(user, task, assignedBy) {
    const emailContent = this.generateTaskAssignedEmail(user, task, assignedBy);
    return await this.sendEmail({
      to: user.email,
      ...emailContent
    });
  }

  async sendPaymentReceivedNotification(user, task, amount) {
    const emailContent = this.generatePaymentReceivedEmail(user, task, amount);
    return await this.sendEmail({
      to: user.email,
      ...emailContent
    });
  }

  async sendTaskCompletedNotification(user, task, freelancer) {
    const emailContent = this.generateTaskCompletedEmail(user, task, freelancer);
    return await this.sendEmail({
      to: user.email,
      ...emailContent
    });
  }

  async sendWelcomeEmail(user) {
    const subject = 'Chào mừng bạn đến với TaskFlow!';
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #8b5cf6, #3b82f6); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .button { display: inline-block; background: #8b5cf6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Chào mừng đến với TaskFlow!</h1>
          </div>
          <div class="content">
            <p>Xin chào <strong>${user.name}</strong>,</p>
            <p>Cảm ơn bạn đã đăng ký TaskFlow! Bạn đã sẵn sàng để ${user.role === 1 ? 'tạo và quản lý các dự án' : 'nhận và thực hiện các công việc freelance'}.</p>
            
            <h3>Bước tiếp theo:</h3>
            <ul>
              <li>Hoàn thiện profile của bạn</li>
              <li>${user.role === 1 ? 'Tạo công việc đầu tiên' : 'Tìm kiếm công việc phù hợp'}</li>
              <li>Khám phá các tính năng của TaskFlow</li>
            </ul>
            
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3001'}/tasks" class="button">
              Bắt đầu ngay
            </a>
            
            <p>Nếu bạn có bất kỳ câu hỏi nào, đừng ngần ngại liên hệ với chúng tôi!</p>
          </div>
          <div class="footer">
            <p>Trân trọng,<br>TaskFlow Team</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
      Chào mừng ${user.name} đến với TaskFlow!
      
      Cảm ơn bạn đã đăng ký. Hãy bắt đầu ${user.role === 1 ? 'tạo dự án' : 'tìm công việc'} tại: ${process.env.FRONTEND_URL || 'http://localhost:3001'}/tasks
      
      Trân trọng,
      TaskFlow Team
    `;

    return await this.sendEmail({
      to: user.email,
      subject,
      html,
      text
    });
  }
}

// Export singleton instance
module.exports = new EmailService();