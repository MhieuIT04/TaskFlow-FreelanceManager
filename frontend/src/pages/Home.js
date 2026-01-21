import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { CheckCircle, Users, Shield, Zap, ArrowRight, Star, Calendar, DollarSign, BarChart3, Clock } from 'lucide-react';

function Home() {
  const { user } = useContext(AuthContext);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 text-white overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }}></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="text-center">
            {/* Main Heading */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Quản lý công việc
              <span className="block text-purple-200">
                & thanh toán freelance
              </span>
            </h1>
            
            {/* Subtitle */}
            <p className="text-xl md:text-2xl text-white/80 mb-10 max-w-3xl mx-auto leading-relaxed">
              Nền tảng toàn diện giúp freelancer quản lý task, theo dõi tiến độ và xử lý thanh toán một cách chuyên nghiệp.
            </p>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
              {!user ? (
                <>
                  <Button asChild size="lg" className="bg-white text-purple-600 hover:bg-white/90 px-8 py-4 text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1">
                    <Link to="/register">
                      Bắt đầu miễn phí
                      <ArrowRight className="icon-sm ml-2" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg" className="border-2 border-white text-white hover:bg-white hover:text-purple-600 px-8 py-4 text-lg">
                    <Link to="/login">
                      Đăng nhập
                    </Link>
                  </Button>
                </>
              ) : (
                <Button asChild size="lg" className="bg-white text-purple-600 hover:bg-white/90 px-8 py-4 text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1">
                  <Link to="/tasks">
                    Vào bảng công việc
                    <ArrowRight className="icon-sm ml-2" />
                  </Link>
                </Button>
              )}
            </div>
            
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <Calendar className="icon-md text-purple-200 mr-2" />
                  <div className="text-3xl font-bold text-white">100+</div>
                </div>
                <div className="text-purple-200 text-sm">Task hoàn thành</div>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <DollarSign className="icon-md text-green-300 mr-2" />
                  <div className="text-3xl font-bold text-white">$50K+</div>
                </div>
                <div className="text-purple-200 text-sm">Đã thanh toán</div>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <Users className="icon-md text-blue-300 mr-2" />
                  <div className="text-3xl font-bold text-white">500+</div>
                </div>
                <div className="text-purple-200 text-sm">Freelancer</div>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <BarChart3 className="icon-md text-yellow-300 mr-2" />
                  <div className="text-3xl font-bold text-white">99%</div>
                </div>
                <div className="text-purple-200 text-sm">Hài lòng</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Tính năng nổi bật
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Mọi thứ bạn cần để quản lý công việc freelance một cách chuyên nghiệp
            </p>
          </div>

          {/* Feature Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <Card className="text-center hover:shadow-lg transition-all duration-200 border-t-4 border-t-purple-500">
              <CardHeader>
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-xl">Kanban Board</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  Quản lý công việc trực quan với bảng Kanban. Kéo thả dễ dàng, theo dõi tiến độ realtime.
                </p>
              </CardContent>
            </Card>

            {/* Feature 2 */}
            <Card className="text-center hover:shadow-lg transition-all duration-200 border-t-4 border-t-green-500">
              <CardHeader>
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <DollarSign className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-xl">Thanh toán an toàn</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  Tích hợp Stripe để thanh toán bảo mật. Escrow system bảo vệ cả Client và Freelancer.
                </p>
              </CardContent>
            </Card>

            {/* Feature 3 */}
            <Card className="text-center hover:shadow-lg transition-all duration-200 border-t-4 border-t-blue-500">
              <CardHeader>
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-xl">Báo cáo chi tiết</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  Theo dõi thu nhập, chi phí và hiệu suất làm việc với dashboard analytics chi tiết.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Cách thức hoạt động
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Quy trình đơn giản để bắt đầu quản lý công việc freelance của bạn
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="text-center">
              <div className="relative mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center mx-auto shadow-lg">
                  <span className="text-2xl font-bold text-white">1</span>
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center">
                  <Star className="w-4 h-4 text-yellow-800" />
                </div>
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Tạo tài khoản</h3>
              <p className="text-muted-foreground">
                Đăng ký tài khoản miễn phí và thiết lập profile freelancer của bạn
              </p>
            </div>

            {/* Step 2 */}
            <div className="text-center">
              <div className="relative mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto shadow-lg">
                  <span className="text-2xl font-bold text-white">2</span>
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-blue-400 rounded-full flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-blue-800" />
                </div>
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Quản lý task</h3>
              <p className="text-muted-foreground">
                Tạo và tổ chức các task trên bảng Kanban, theo dõi tiến độ công việc
              </p>
            </div>

            {/* Step 3 */}
            <div className="text-center">
              <div className="relative mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto shadow-lg">
                  <span className="text-2xl font-bold text-white">3</span>
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-green-400 rounded-full flex items-center justify-center">
                  <DollarSign className="w-4 h-4 text-green-800" />
                </div>
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Nhận thanh toán</h3>
              <p className="text-muted-foreground">
                Xử lý thanh toán an toàn và theo dõi thu nhập từ các dự án
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-purple-600 to-indigo-700 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Sẵn sàng nâng cao hiệu quả làm việc?
          </h2>
          <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
            Tham gia cùng hàng nghìn freelancer đang sử dụng nền tảng của chúng tôi
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="bg-white text-purple-600 hover:bg-white/90 px-8 py-3">
              <Link to="/register">
                <Calendar className="icon-sm mr-2" />
                Bắt đầu miễn phí
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="border-2 border-white text-white hover:bg-white hover:text-purple-600 px-8 py-3">
              <Link to="/login">
                <Clock className="icon-sm mr-2" />
                Xem demo
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* User Status Section */}
      {user && (
        <section className="py-16 bg-muted/50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Card className="shadow-lg">
              <CardHeader>
                <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-10 h-10 text-white" />
                </div>
                <CardTitle className="text-3xl mb-4">
                  Chào mừng trở lại, <span className="text-primary">{user.name}</span>!
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xl text-muted-foreground mb-6">
                  Bạn đang đăng nhập với vai trò{' '}
                  <Badge variant={user.role === 1 ? 'default' : 'secondary'} className="text-base px-3 py-1">
                    {user.role === 1 ? 'Client' : 'Freelancer'}
                  </Badge>
                </p>
                <Button asChild size="lg">
                  <Link to="/tasks">
                    <Zap className="icon-sm mr-2" />
                    Vào bảng công việc ngay
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>
      )}
    </div>
  );
}

export default Home;