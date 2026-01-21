import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, Mail, Phone, MapPin, Calendar, DollarSign, BarChart3 } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo & Description */}
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <Zap className="icon-md text-white" />
              </div>
              <span className="text-xl font-bold text-white">TaskFlow</span>
            </div>
            <p className="text-slate-300 mb-6 text-sm leading-relaxed">
              Nền tảng quản lý công việc và thanh toán toàn diện cho freelancer. 
              Tối ưu hóa quy trình làm việc và tăng hiệu quả.
            </p>
            <div className="text-sm text-slate-400">
              <p>support@taskflow.local</p>
            </div>
          </div>

          {/* Tính năng */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Tính năng
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a href="#" className="text-slate-300 hover:text-white transition-colors flex items-center">
                  <Calendar className="icon-xs mr-2" />
                  Quản lý task
                </a>
              </li>
              <li>
                <a href="#" className="text-slate-300 hover:text-white transition-colors flex items-center">
                  <DollarSign className="icon-xs mr-2" />
                  Thanh toán
                </a>
              </li>
              <li>
                <a href="#" className="text-slate-300 hover:text-white transition-colors flex items-center">
                  <BarChart3 className="icon-xs mr-2" />
                  Báo cáo
                </a>
              </li>
              <li>
                <a href="#" className="text-slate-300 hover:text-white transition-colors">
                  Tích hợp API
                </a>
              </li>
            </ul>
          </div>

          {/* Hỗ trợ */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Hỗ trợ
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a href="#" className="text-slate-300 hover:text-white transition-colors">
                  Trung tâm trợ giúp
                </a>
              </li>
              <li>
                <a href="#" className="text-slate-300 hover:text-white transition-colors">
                  Hướng dẫn sử dụng
                </a>
              </li>
              <li>
                <a href="#" className="text-slate-300 hover:text-white transition-colors">
                  Video tutorials
                </a>
              </li>
              <li>
                <a href="#" className="text-slate-300 hover:text-white transition-colors">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Liên hệ */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Liên hệ
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center text-slate-300">
                <Mail className="icon-xs mr-2" />
                Hỗ trợ khách hàng
              </li>
              <li className="flex items-center text-slate-300">
                <Phone className="icon-xs mr-2" />
                Hotline 24/7
              </li>
              <li>
                <a href="#" className="text-slate-300 hover:text-white transition-colors">
                  Chính sách bảo mật
                </a>
              </li>
              <li>
                <a href="#" className="text-slate-300 hover:text-white transition-colors">
                  Điều khoản sử dụng
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 pt-8 border-t border-slate-700 flex flex-col md:flex-row justify-between items-center">
          <p className="text-slate-400 text-sm">
            © 2024 TaskFlow - Freelance Task & Payment Manager. All rights reserved.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="text-slate-400 hover:text-white text-sm transition-colors">
              Điều khoản
            </a>
            <a href="#" className="text-slate-400 hover:text-white text-sm transition-colors">
              Bảo mật
            </a>
            <a href="#" className="text-slate-400 hover:text-white text-sm transition-colors">
              Cookies
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}