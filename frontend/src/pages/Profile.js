import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import FileUpload from '../components/FileUpload';
import ImagePreview from '../components/ImagePreview';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  Calendar, 
  Star, 
  Award, 
  Briefcase,
  Edit,
  Camera,
  Plus,
  X,
  Save,
  DollarSign,
  Clock,
  CheckCircle,
  BarChart3
} from 'lucide-react';

export default function Profile() {
  const { userId } = useParams();
  const { user: currentUser, authAxios } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [newSkill, setNewSkill] = useState('');
  const [showAvatarUpload, setShowAvatarUpload] = useState(false);
  const [stats, setStats] = useState(null);

  const isOwnProfile = !userId || (currentUser && userId === currentUser.id);

  useEffect(() => {
    fetchProfile();
    if (isOwnProfile) {
      fetchStats();
    }
  }, [userId]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const targetUserId = userId || currentUser?.id;
      if (!targetUserId) return;

      const response = await authAxios.get(`/api/users/${targetUserId}`);
      setProfile(response.data);
      setEditForm(response.data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await authAxios.get('/api/dashboard/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSaveProfile = async () => {
    try {
      const response = await authAxios.put(`/api/users/${profile._id}`, editForm);
      setProfile(response.data);
      setEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Cập nhật profile thất bại');
    }
  };

  const handleAvatarUpload = async (formData) => {
    try {
      const response = await authAxios.post('/api/files/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setProfile(prev => ({ ...prev, avatar: response.data.file.url }));
      setShowAvatarUpload(false);
    } catch (error) {
      console.error('Avatar upload error:', error);
      throw new Error(error.response?.data?.message || 'Upload thất bại');
    }
  };

  const addSkill = () => {
    if (newSkill.trim() && !editForm.skills?.includes(newSkill.trim())) {
      setEditForm(prev => ({
        ...prev,
        skills: [...(prev.skills || []), newSkill.trim()]
      }));
      setNewSkill('');
    }
  };

  const removeSkill = (skillToRemove) => {
    setEditForm(prev => ({
      ...prev,
      skills: prev.skills?.filter(skill => skill !== skillToRemove) || []
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <User className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-foreground mb-2">Profile không tồn tại</h2>
          <p className="text-muted-foreground">Không tìm thấy thông tin người dùng này.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row items-center space-y-6 md:space-y-0 md:space-x-8">
            {/* Avatar */}
            <div className="relative">
              <div className="w-32 h-32 rounded-full overflow-hidden bg-white/20 flex items-center justify-center">
                {profile.avatar ? (
                  <img 
                    src={profile.avatar} 
                    alt={profile.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-16 h-16 text-white/70" />
                )}
              </div>
              {isOwnProfile && (
                <Button
                  variant="secondary"
                  size="icon"
                  onClick={() => setShowAvatarUpload(true)}
                  className="absolute bottom-0 right-0 rounded-full h-10 w-10"
                >
                  <Camera className="w-4 h-4" />
                </Button>
              )}
            </div>

            {/* Basic Info */}
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold mb-2">{profile.name}</h1>
                  <div className="flex items-center justify-center md:justify-start space-x-4 text-white/80">
                    <Badge variant={profile.role === 1 ? 'secondary' : 'default'} className="bg-white/20 text-white border-white/30">
                      {profile.role === 1 ? 'Client' : 'Freelancer'}
                    </Badge>
                    {profile.isVerified && (
                      <div className="flex items-center">
                        <CheckCircle className="w-4 h-4 mr-1" />
                        <span className="text-sm">Đã xác thực</span>
                      </div>
                    )}
                  </div>
                </div>
                {isOwnProfile && (
                  <Button
                    variant="secondary"
                    onClick={() => setEditing(!editing)}
                    className="mt-4 md:mt-0"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    {editing ? 'Hủy' : 'Chỉnh sửa'}
                  </Button>
                )}
              </div>

              {/* Contact Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                {profile.email && (
                  <div className="flex items-center justify-center md:justify-start">
                    <Mail className="w-4 h-4 mr-2" />
                    <span>{profile.email}</span>
                  </div>
                )}
                {profile.location && (
                  <div className="flex items-center justify-center md:justify-start">
                    <MapPin className="w-4 h-4 mr-2" />
                    <span>{profile.location}</span>
                  </div>
                )}
                {profile.phone && (
                  <div className="flex items-center justify-center md:justify-start">
                    <Phone className="w-4 h-4 mr-2" />
                    <span>{profile.phone}</span>
                  </div>
                )}
                {profile.website && (
                  <div className="flex items-center justify-center md:justify-start">
                    <Globe className="w-4 h-4 mr-2" />
                    <a href={profile.website} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      Website
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Bio Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="w-5 h-5 mr-2" />
                  Giới thiệu
                </CardTitle>
              </CardHeader>
              <CardContent>
                {editing ? (
                  <textarea
                    value={editForm.bio || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                    placeholder="Viết giới thiệu về bản thân..."
                    className="input-field min-h-[120px] resize-none"
                  />
                ) : (
                  <p className="text-muted-foreground leading-relaxed">
                    {profile.bio || 'Chưa có thông tin giới thiệu.'}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Skills Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Award className="w-5 h-5 mr-2" />
                  Kỹ năng
                </CardTitle>
              </CardHeader>
              <CardContent>
                {editing ? (
                  <div className="space-y-4">
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        placeholder="Thêm kỹ năng..."
                        className="input-field flex-1"
                        onKeyPress={(e) => e.key === 'Enter' && addSkill()}
                      />
                      <Button onClick={addSkill} size="icon">
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {editForm.skills?.map((skill, index) => (
                        <Badge key={index} variant="secondary" className="flex items-center space-x-1">
                          <span>{skill}</span>
                          <button
                            onClick={() => removeSkill(skill)}
                            className="ml-1 hover:text-destructive"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {profile.skills && profile.skills.length > 0 ? (
                      profile.skills.map((skill, index) => (
                        <Badge key={index} variant="secondary">
                          {skill}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-muted-foreground">Chưa có kỹ năng nào được thêm.</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Contact Information (Editing) */}
            {editing && (
              <Card>
                <CardHeader>
                  <CardTitle>Thông tin liên hệ</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Số điện thoại
                    </label>
                    <input
                      type="tel"
                      value={editForm.phone || ''}
                      onChange={(e) => setEditForm(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="Nhập số điện thoại"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Địa chỉ
                    </label>
                    <input
                      type="text"
                      value={editForm.location || ''}
                      onChange={(e) => setEditForm(prev => ({ ...prev, location: e.target.value }))}
                      placeholder="Nhập địa chỉ"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Website
                    </label>
                    <input
                      type="url"
                      value={editForm.website || ''}
                      onChange={(e) => setEditForm(prev => ({ ...prev, website: e.target.value }))}
                      placeholder="https://yourwebsite.com"
                      className="input-field"
                    />
                  </div>
                  <Button onClick={handleSaveProfile} className="w-full">
                    <Save className="w-4 h-4 mr-2" />
                    Lưu thay đổi
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Stats (Own Profile Only) */}
            {isOwnProfile && stats && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="w-5 h-5 mr-2" />
                    Thống kê
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Briefcase className="w-4 h-4 mr-2 text-blue-500" />
                      <span className="text-sm">Tổng tasks</span>
                    </div>
                    <Badge variant="outline">{stats.totalTasks}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
                      <span className="text-sm">Hoàn thành</span>
                    </div>
                    <Badge variant="outline">{stats.completedTasks}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <DollarSign className="w-4 h-4 mr-2 text-yellow-500" />
                      <span className="text-sm">
                        {profile.role === 1 ? 'Đã chi' : 'Đã kiếm'}
                      </span>
                    </div>
                    <Badge variant="outline">
                      ${profile.role === 1 ? stats.totalSpent : stats.totalEarned}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Star className="w-4 h-4 mr-2 text-purple-500" />
                      <span className="text-sm">Tỷ lệ hoàn thành</span>
                    </div>
                    <Badge variant="outline">{stats.completionRate}%</Badge>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Member Since */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="w-5 h-5 mr-2" />
                  Thành viên từ
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  {new Date(profile.createdAt).toLocaleDateString('vi-VN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </CardContent>
            </Card>

            {/* Activity Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Clock className="w-5 h-5 mr-2" />
                  Hoạt động
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-muted-foreground">
                    Hoạt động {new Date(profile.lastActive).toLocaleDateString('vi-VN')}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Avatar Upload Modal */}
      {showAvatarUpload && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="max-w-md w-full">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Cập nhật avatar</CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowAvatarUpload(false)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <FileUpload
                onUpload={handleAvatarUpload}
                maxFiles={1}
                accept="image/*"
                multiple={false}
              />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}