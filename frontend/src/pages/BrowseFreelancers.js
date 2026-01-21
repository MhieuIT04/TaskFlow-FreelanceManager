import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import FreelancerCard from '../components/FreelancerCard';
import { 
  Search, 
  Filter, 
  Users, 
  MapPin, 
  Award,
  X,
  Loader2
} from 'lucide-react';

export default function BrowseFreelancers() {
  const { authAxios } = useContext(AuthContext);
  const [freelancers, setFreelancers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    skills: [],
    location: '',
    isVerified: null
  });
  const [showFilters, setShowFilters] = useState(false);
  const [availableSkills] = useState([
    'JavaScript', 'React', 'Node.js', 'Python', 'PHP', 'Laravel',
    'Vue.js', 'Angular', 'WordPress', 'Shopify', 'UI/UX Design',
    'Graphic Design', 'Content Writing', 'SEO', 'Digital Marketing',
    'Data Analysis', 'Machine Learning', 'Mobile Development'
  ]);

  useEffect(() => {
    fetchFreelancers();
  }, []);

  const fetchFreelancers = async () => {
    try {
      setLoading(true);
      const response = await authAxios.get('/api/users/freelancers/list');
      setFreelancers(response.data);
    } catch (error) {
      console.error('Error fetching freelancers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const response = await authAxios.post('/api/users/search', {
        query: searchQuery,
        filters: {
          role: 0, // Freelancers only
          ...filters
        }
      });
      setFreelancers(response.data);
    } catch (error) {
      console.error('Error searching freelancers:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSkillFilter = (skill) => {
    setFilters(prev => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill]
    }));
  };

  const clearFilters = () => {
    setFilters({
      skills: [],
      location: '',
      isVerified: null
    });
    setSearchQuery('');
    fetchFreelancers();
  };

  const applyFilters = () => {
    handleSearch();
    setShowFilters(false);
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="bg-card shadow-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center justify-center">
              <Users className="w-8 h-8 mr-3 text-primary" />
              Tìm Freelancer
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Khám phá và kết nối với các freelancer tài năng cho dự án của bạn
            </p>
          </div>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto">
            <div className="flex space-x-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm theo tên, kỹ năng, mô tả..."
                  className="input-field pl-12"
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
              <Button onClick={handleSearch} disabled={loading}>
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  'Tìm kiếm'
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="w-4 h-4 mr-2" />
                Bộ lọc
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters Panel */}
        {showFilters && (
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center">
                  <Filter className="w-5 h-5 mr-2" />
                  Bộ lọc tìm kiếm
                </CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowFilters(false)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Location Filter */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  Địa điểm
                </label>
                <input
                  type="text"
                  value={filters.location}
                  onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="Nhập thành phố, quốc gia..."
                  className="input-field max-w-md"
                />
              </div>

              {/* Skills Filter */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  <Award className="w-4 h-4 inline mr-1" />
                  Kỹ năng
                </label>
                <div className="flex flex-wrap gap-2">
                  {availableSkills.map((skill) => (
                    <Badge
                      key={skill}
                      variant={filters.skills.includes(skill) ? 'default' : 'outline'}
                      className="cursor-pointer hover:bg-primary/80 transition-colors"
                      onClick={() => toggleSkillFilter(skill)}
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
                {filters.skills.length > 0 && (
                  <div className="mt-2">
                    <span className="text-sm text-muted-foreground">
                      Đã chọn: {filters.skills.join(', ')}
                    </span>
                  </div>
                )}
              </div>

              {/* Verification Filter */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Trạng thái xác thực
                </label>
                <div className="flex space-x-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="verification"
                      checked={filters.isVerified === null}
                      onChange={() => setFilters(prev => ({ ...prev, isVerified: null }))}
                      className="mr-2"
                    />
                    Tất cả
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="verification"
                      checked={filters.isVerified === true}
                      onChange={() => setFilters(prev => ({ ...prev, isVerified: true }))}
                      className="mr-2"
                    />
                    Đã xác thực
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="verification"
                      checked={filters.isVerified === false}
                      onChange={() => setFilters(prev => ({ ...prev, isVerified: false }))}
                      className="mr-2"
                    />
                    Chưa xác thực
                  </label>
                </div>
              </div>

              {/* Filter Actions */}
              <div className="flex space-x-4 pt-4 border-t border-border">
                <Button onClick={applyFilters}>
                  Áp dụng bộ lọc
                </Button>
                <Button variant="outline" onClick={clearFilters}>
                  Xóa bộ lọc
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Active Filters Display */}
        {(filters.skills.length > 0 || filters.location || filters.isVerified !== null) && (
          <div className="mb-6">
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-sm font-medium text-foreground">Bộ lọc đang áp dụng:</span>
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <X className="w-3 h-3 mr-1" />
                Xóa tất cả
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {filters.skills.map((skill) => (
                <Badge key={skill} variant="secondary" className="flex items-center space-x-1">
                  <span>{skill}</span>
                  <button
                    onClick={() => toggleSkillFilter(skill)}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
              {filters.location && (
                <Badge variant="secondary" className="flex items-center space-x-1">
                  <MapPin className="w-3 h-3" />
                  <span>{filters.location}</span>
                  <button
                    onClick={() => setFilters(prev => ({ ...prev, location: '' }))}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}
              {filters.isVerified !== null && (
                <Badge variant="secondary" className="flex items-center space-x-1">
                  <span>{filters.isVerified ? 'Đã xác thực' : 'Chưa xác thực'}</span>
                  <button
                    onClick={() => setFilters(prev => ({ ...prev, isVerified: null }))}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Results */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
              <p className="text-muted-foreground">Đang tìm kiếm freelancer...</p>
            </div>
          </div>
        ) : freelancers.length === 0 ? (
          <div className="text-center py-20">
            <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Không tìm thấy freelancer nào
            </h3>
            <p className="text-muted-foreground mb-6">
              Thử điều chỉnh bộ lọc hoặc từ khóa tìm kiếm
            </p>
            <Button onClick={clearFilters} variant="outline">
              Xóa bộ lọc và tìm lại
            </Button>
          </div>
        ) : (
          <>
            {/* Results Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-foreground">
                Tìm thấy {freelancers.length} freelancer
              </h2>
            </div>

            {/* Freelancer Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {freelancers.map((freelancer) => (
                <FreelancerCard
                  key={freelancer._id}
                  freelancer={freelancer}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}