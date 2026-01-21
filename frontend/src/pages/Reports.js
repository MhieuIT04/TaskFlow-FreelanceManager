import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import TaskStatusChart from '../components/charts/TaskStatusChart';
import PaymentTrendChart from '../components/charts/PaymentTrendChart';
import TaskCompletionChart from '../components/charts/TaskCompletionChart';
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  Calendar, 
  Download,
  FileText,
  PieChart,
  Activity,
  RefreshCw
} from 'lucide-react';

function Reports() {
  const { authAxios, user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30'); // days

  useEffect(() => {
    if (!user) return;
    
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch dashboard stats
        const statsRes = await authAxios.get('/api/dashboard/stats');
        setStats(statsRes.data);
        
        // Fetch activities
        const activitiesRes = await authAxios.get('/api/dashboard/activities');
        setActivities(activitiesRes.data);
        
        // Fetch payment history
        const paymentsRes = await authAxios.get('/api/payments/history');
        setPaymentHistory(paymentsRes.data);
        
      } catch (error) {
        console.error('Error fetching reports data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [authAxios, user, dateRange]);

  const exportReport = () => {
    const data = {
      user: user.name,
      role: user.role === 1 ? 'Client' : 'Freelancer',
      stats,
      activities,
      paymentHistory,
      generatedAt: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taskflow-report-${user.name}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="card max-w-md text-center animate-fade-in">
          <h2 className="text-xl font-semibold text-slate-900 mb-2">Yêu cầu đăng nhập</h2>
          <p className="text-slate-600 mb-6">Bạn cần đăng nhập để xem báo cáo</p>
          <a href="/login" className="btn-primary">Đăng nhập ngay</a>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="bg-card shadow-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center">
                <BarChart3 className="w-8 h-8 mr-3 text-primary" />
                Báo cáo & Thống kê
              </h1>
              <p className="text-muted-foreground">
                Theo dõi hiệu suất và phân tích dữ liệu của bạn
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="input-field w-auto"
              >
                <option value="7">7 ngày qua</option>
                <option value="30">30 ngày qua</option>
                <option value="90">90 ngày qua</option>
                <option value="365">1 năm qua</option>
              </select>
              <Button onClick={exportReport} variant="outline">
                <Download className="icon-sm mr-2" />
                Xuất báo cáo
              </Button>
              <Button 
                onClick={() => window.location.reload()} 
                variant="outline"
                className="text-muted-foreground"
              >
                <RefreshCw className="icon-sm mr-2" />
                Làm mới
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Tổng Tasks</p>
                    <p className="text-2xl font-bold text-foreground">{stats.totalTasks}</p>
                  </div>
                  <FileText className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Hoàn thành</p>
                    <p className="text-2xl font-bold text-foreground">{stats.completedTasks}</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      {user.role === 1 ? 'Tổng chi tiêu' : 'Tổng thu nhập'}
                    </p>
                    <p className="text-2xl font-bold text-foreground">
                      ${user.role === 1 ? stats.totalSpent : stats.totalEarned}
                    </p>
                  </div>
                  <DollarSign className="w-8 h-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Tỷ lệ hoàn thành</p>
                    <p className="text-2xl font-bold text-foreground">{stats.completionRate}%</p>
                  </div>
                  <PieChart className="w-8 h-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Task Status Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <PieChart className="w-5 h-5 mr-2" />
                Phân bố trạng thái task
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TaskStatusChart stats={stats} />
            </CardContent>
          </Card>

          {/* Payment Trend */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-2" />
                {user.role === 1 ? 'Xu hướng chi tiêu' : 'Xu hướng thu nhập'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <PaymentTrendChart paymentHistory={paymentHistory} userRole={user.role} />
            </CardContent>
          </Card>
        </div>

        {/* Task Completion Chart */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              Hiệu suất hoàn thành task (4 tuần gần đây)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TaskCompletionChart activities={activities} />
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Activities */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="w-5 h-5 mr-2" />
                Hoạt động gần đây
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activities.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">Chưa có hoạt động nào</p>
                ) : (
                  activities.map((activity, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-medium text-foreground">{activity.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {new Date(activity.updatedAt).toLocaleDateString('vi-VN')}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={
                          activity.status === 'Done' ? 'success' :
                          activity.status === 'In Progress' ? 'info' : 'warning'
                        }>
                          {activity.status}
                        </Badge>
                        <Badge variant={
                          activity.paymentStatus === 'Released' ? 'success' :
                          activity.paymentStatus === 'Paid' ? 'info' : 'warning'
                        }>
                          {activity.paymentStatus}
                        </Badge>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Payment History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <DollarSign className="w-5 h-5 mr-2" />
                Lịch sử thanh toán
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {paymentHistory.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">Chưa có giao dịch nào</p>
                ) : (
                  paymentHistory.map((payment, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-medium text-foreground">{payment.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {new Date(payment.updatedAt).toLocaleDateString('vi-VN')}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {user.role === 1 ? 
                            `Freelancer: ${payment.assignedTo?.name}` : 
                            `Client: ${payment.createdBy?.name}`
                          }
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-foreground">${payment.paymentAmount}</p>
                        <Badge variant={
                          payment.paymentStatus === 'Released' ? 'success' : 'info'
                        }>
                          {payment.paymentStatus}
                        </Badge>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Placeholder */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              Biểu đồ thống kê
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center bg-muted/50 rounded-lg">
              <div className="text-center">
                <BarChart3 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Biểu đồ sẽ được thêm trong phiên bản tiếp theo</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Sẽ hiển thị xu hướng thu nhập, chi tiêu và hiệu suất theo thời gian
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default Reports;