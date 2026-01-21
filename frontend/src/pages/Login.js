import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { LogIn, User, Briefcase, Eye, EyeOff } from 'lucide-react';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      await login(email, password);
      navigate('/tasks');
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || 'Đăng nhập thất bại';
      alert(`Đăng nhập thất bại: ${msg}`);
      console.error('Login error', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemoAccount = (type) => {
    if (type === 'client') {
      setEmail('client1@example.com');
      setPassword('password123');
    } else {
      setEmail('freelancer1@example.com');
      setPassword('password123');
    }
  };

  return (
    <div className="py-20 bg-background">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-xl">
              <LogIn className="w-8 h-8 text-primary-foreground" />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-foreground mb-2">Chào mừng trở lại</h2>
          <p className="text-muted-foreground">
            Chưa có tài khoản?{' '}
            <Link to="/register" className="text-primary hover:text-primary/80 font-medium transition-colors">
              Đăng ký ngay
            </Link>
          </p>
        </div>

        {/* Login Form */}
        <Card className="shadow-lg">
          <CardContent className="p-8">
            <form onSubmit={submit} className="space-y-6">
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-foreground mb-2">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Nhập email của bạn"
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-foreground mb-2">
                  Mật khẩu
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu"
                    className="input-field pr-12"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="icon-sm" /> : <Eye className="icon-sm" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full text-base py-3"
                size="lg"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 icon-sm text-primary-foreground" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Đang đăng nhập...
                  </div>
                ) : (
                  <>
                    <LogIn className="icon-sm mr-2" />
                    Đăng nhập
                  </>
                )}
              </Button>
            </form>

            {/* Demo Accounts */}
            <div className="mt-8 pt-6 border-t border-border">
              <h3 className="text-sm font-semibold text-foreground mb-4 text-center">Tài khoản demo</h3>
              <div className="space-y-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fillDemoAccount('client')}
                  className="w-full justify-start"
                >
                  <User className="icon-sm mr-2" />
                  <span className="flex-1 text-left">Client Demo</span>
                  <Badge variant="secondary">Client</Badge>
                </Button>
                
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fillDemoAccount('freelancer')}
                  className="w-full justify-start"
                >
                  <Briefcase className="icon-sm mr-2" />
                  <span className="flex-1 text-left">Freelancer Demo</span>
                  <Badge variant="default">Freelancer</Badge>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Back to Home */}
        <div className="text-center mt-6">
          <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors text-sm">
            ← Quay về trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
