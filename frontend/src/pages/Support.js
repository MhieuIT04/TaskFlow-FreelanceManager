import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { 
  HelpCircle, 
  MessageCircle, 
  Mail, 
  Phone, 
  Book,
  Search,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Send
} from 'lucide-react';

function Support() {
  const { user } = useContext(AuthContext);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [contactForm, setContactForm] = useState({
    subject: '',
    message: '',
    priority: 'medium'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const faqs = [
    {
      id: 1,
      question: 'Làm thế nào để tạo task mới?',
      answer: 'Để tạo task mới, bạn cần đăng nhập với tài khoản Client, sau đó vào trang "Bảng công việc" và nhấn nút "Tạo task mới". Điền đầy đủ thông tin về công việc, chọn freelancer (tùy chọn) và số tiền thanh toán.',
      category: 'Sử dụng cơ bản'
    },
    {
      id: 2,
      question: 'Hệ thống thanh toán escrow hoạt động như thế nào?',
      answer: 'Hệ thống escrow đảm bảo an toàn cho cả Client và Freelancer. Client thanh toán trước, tiền được giữ trong escrow. Khi công việc hoàn thành, Client có thể giải ngân để chuyển tiền cho Freelancer.',
      category: 'Thanh toán'
    },
    {
      id: 3,
      question: 'Tôi có thể chat với ai trong task?',
      answer: 'Chức năng chat chỉ hoạt động giữa Client (người tạo task) và Freelancer (người được giao task). Đây là kênh liên lạc riêng tư để thảo luận về công việc.',
      category: 'Chat & Liên lạc'
    },
    {
      id: 4,
      question: 'Làm thế nào để thay đổi trạng thái task?',
      answer: 'Bạn có thể kéo thả task giữa các cột "Cần làm", "Đang làm", "Hoàn thành" trên bảng Kanban. Chỉ người tạo task hoặc người được giao mới có quyền thay đổi trạng thái.',
      category: 'Quản lý Task'
    },
    {
      id: 5,
      question: 'Tại sao tôi không thể thanh toán?',
      answer: 'Lỗi thanh toán thường do chưa cấu hình Stripe API key. Đây là tính năng demo, trong thực tế cần thiết lập tài khoản Stripe và cấu hình API key trong file .env.',
      category: 'Thanh toán'
    },
    {
      id: 6,
      question: 'Làm thế nào để xem báo cáo?',
      answer: 'Vào trang "Báo cáo" từ menu điều hướng để xem thống kê chi tiết về tasks, thanh toán, và hiệu suất làm việc của bạn.',
      category: 'Báo cáo'
    }
  ];

  const filteredFaqs = faqs.filter(faq => 
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      alert('Cảm ơn bạn đã liên hệ! Chúng tôi sẽ phản hồi trong vòng 24 giờ.');
      setContactForm({ subject: '', message: '', priority: 'medium' });
      setIsSubmitting(false);
    }, 1000);
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="bg-card shadow-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center justify-center">
              <HelpCircle className="w-8 h-8 mr-3 text-primary" />
              Trung tâm hỗ trợ
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Tìm câu trả lời cho câu hỏi của bạn hoặc liên hệ với đội ngũ hỗ trợ
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="p-6 text-center">
              <Book className="w-12 h-12 text-blue-500 mx-auto mb-4" />
              <h3 className="font-semibold text-foreground mb-2">Hướng dẫn sử dụng</h3>
              <p className="text-sm text-muted-foreground">
                Tìm hiểu cách sử dụng TaskFlow một cách hiệu quả
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="p-6 text-center">
              <MessageCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <h3 className="font-semibold text-foreground mb-2">Chat trực tiếp</h3>
              <p className="text-sm text-muted-foreground">
                Trò chuyện với đội ngũ hỗ trợ (8:00 - 22:00)
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="p-6 text-center">
              <Mail className="w-12 h-12 text-purple-500 mx-auto mb-4" />
              <h3 className="font-semibold text-foreground mb-2">Gửi ticket</h3>
              <p className="text-sm text-muted-foreground">
                Gửi yêu cầu hỗ trợ chi tiết qua email
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* FAQ Section */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <HelpCircle className="w-5 h-5 mr-2" />
                  Câu hỏi thường gặp
                </CardTitle>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Tìm kiếm câu hỏi..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="input-field pl-10"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredFaqs.map((faq) => (
                    <div key={faq.id} className="border border-border rounded-lg">
                      <button
                        onClick={() => setExpandedFaq(expandedFaq === faq.id ? null : faq.id)}
                        className="w-full p-4 text-left flex items-center justify-between hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex-1">
                          <h4 className="font-medium text-foreground">{faq.question}</h4>
                          <Badge variant="outline" className="mt-2 text-xs">
                            {faq.category}
                          </Badge>
                        </div>
                        {expandedFaq === faq.id ? (
                          <ChevronDown className="w-5 h-5 text-muted-foreground" />
                        ) : (
                          <ChevronRight className="w-5 h-5 text-muted-foreground" />
                        )}
                      </button>
                      {expandedFaq === faq.id && (
                        <div className="p-4 pt-0 border-t border-border bg-muted/20">
                          <p className="text-muted-foreground">{faq.answer}</p>
                        </div>
                      )}
                    </div>
                  ))}
                  
                  {filteredFaqs.length === 0 && (
                    <div className="text-center py-8">
                      <Search className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">Không tìm thấy câu hỏi nào phù hợp</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contact Form */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Send className="w-5 h-5 mr-2" />
                  Liên hệ hỗ trợ
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Chủ đề
                    </label>
                    <input
                      type="text"
                      value={contactForm.subject}
                      onChange={(e) => setContactForm(prev => ({ ...prev, subject: e.target.value }))}
                      placeholder="Mô tả ngắn gọn vấn đề..."
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Mức độ ưu tiên
                    </label>
                    <select
                      value={contactForm.priority}
                      onChange={(e) => setContactForm(prev => ({ ...prev, priority: e.target.value }))}
                      className="input-field"
                    >
                      <option value="low">Thấp</option>
                      <option value="medium">Trung bình</option>
                      <option value="high">Cao</option>
                      <option value="urgent">Khẩn cấp</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Nội dung chi tiết
                    </label>
                    <textarea
                      value={contactForm.message}
                      onChange={(e) => setContactForm(prev => ({ ...prev, message: e.target.value }))}
                      placeholder="Mô tả chi tiết vấn đề bạn gặp phải..."
                      rows={5}
                      className="input-field resize-none"
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting || !contactForm.subject || !contactForm.message}
                    className="w-full"
                  >
                    {isSubmitting ? (
                      <div className="flex items-center">
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Đang gửi...
                      </div>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Gửi yêu cầu
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Contact Info */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Thông tin liên hệ</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center">
                  <Mail className="w-5 h-5 text-muted-foreground mr-3" />
                  <div>
                    <p className="font-medium text-foreground">Email</p>
                    <p className="text-sm text-muted-foreground">support@taskflow.com</p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <Phone className="w-5 h-5 text-muted-foreground mr-3" />
                  <div>
                    <p className="font-medium text-foreground">Hotline</p>
                    <p className="text-sm text-muted-foreground">1900 1234 (8:00 - 22:00)</p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <MessageCircle className="w-5 h-5 text-muted-foreground mr-3" />
                  <div>
                    <p className="font-medium text-foreground">Live Chat</p>
                    <p className="text-sm text-muted-foreground">Trực tuyến 24/7</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* System Status */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Trạng thái hệ thống</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
                <div>
                  <p className="font-medium text-green-800">API Server</p>
                  <p className="text-sm text-green-600">Hoạt động bình thường</p>
                </div>
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
                <div>
                  <p className="font-medium text-green-800">Database</p>
                  <p className="text-sm text-green-600">Kết nối ổn định</p>
                </div>
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <div>
                  <p className="font-medium text-yellow-800">Payment Gateway</p>
                  <p className="text-sm text-yellow-600">Demo mode</p>
                </div>
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default Support;