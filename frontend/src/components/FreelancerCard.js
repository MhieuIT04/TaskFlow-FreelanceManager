import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { 
  User, 
  MapPin, 
  Star, 
  CheckCircle, 
  Briefcase,
  Calendar,
  Award
} from 'lucide-react';

export default function FreelancerCard({ 
  freelancer, 
  onSelect, 
  showSelectButton = false,
  className = "" 
}) {
  const {
    _id,
    name,
    avatar,
    bio,
    skills = [],
    location,
    isVerified,
    createdAt,
    stats = {}
  } = freelancer;

  const memberSince = new Date(createdAt).getFullYear();
  const completionRate = stats.completionRate || 0;
  const totalTasks = stats.totalTasks || 0;

  return (
    <Card className={`hover:shadow-lg transition-all duration-200 ${className}`}>
      <CardHeader className="pb-4">
        <div className="flex items-start space-x-4">
          {/* Avatar */}
          <div className="relative">
            <div className="w-16 h-16 rounded-full overflow-hidden bg-muted flex items-center justify-center">
              {avatar ? (
                <img 
                  src={avatar} 
                  alt={name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-8 h-8 text-muted-foreground" />
              )}
            </div>
            {isVerified && (
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center border-2 border-background">
                <CheckCircle className="w-3 h-3 text-white" />
              </div>
            )}
          </div>

          {/* Basic Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-2">
              <Link 
                to={`/profile/${_id}`}
                className="text-lg font-semibold text-foreground hover:text-primary transition-colors truncate"
              >
                {name}
              </Link>
              {completionRate > 0 && (
                <div className="flex items-center text-sm text-muted-foreground">
                  <Star className="w-4 h-4 mr-1 text-yellow-500" />
                  <span>{completionRate}%</span>
                </div>
              )}
            </div>

            {/* Location */}
            {location && (
              <div className="flex items-center text-sm text-muted-foreground mb-2">
                <MapPin className="w-4 h-4 mr-1" />
                <span className="truncate">{location}</span>
              </div>
            )}

            {/* Stats */}
            <div className="flex items-center space-x-4 text-xs text-muted-foreground">
              <div className="flex items-center">
                <Briefcase className="w-3 h-3 mr-1" />
                <span>{totalTasks} task{totalTasks !== 1 ? 's' : ''}</span>
              </div>
              <div className="flex items-center">
                <Calendar className="w-3 h-3 mr-1" />
                <span>Từ {memberSince}</span>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {/* Bio */}
        {bio && (
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2 leading-relaxed">
            {bio}
          </p>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center mb-2">
              <Award className="w-4 h-4 mr-1 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">Kỹ năng</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {skills.slice(0, 4).map((skill, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {skill}
                </Badge>
              ))}
              {skills.length > 4 && (
                <Badge variant="outline" className="text-xs">
                  +{skills.length - 4} khác
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between">
          <Link to={`/profile/${_id}`}>
            <Button variant="outline" size="sm">
              Xem profile
            </Button>
          </Link>
          
          {showSelectButton && onSelect && (
            <Button 
              onClick={() => onSelect(freelancer)}
              size="sm"
            >
              Chọn freelancer
            </Button>
          )}
        </div>

        {/* Performance Indicator */}
        {completionRate > 0 && (
          <div className="mt-4 pt-4 border-t border-border">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Tỷ lệ hoàn thành</span>
              <span>{completionRate}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all duration-300 ${
                  completionRate >= 80 ? 'bg-green-500' :
                  completionRate >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
                style={{ width: `${Math.min(completionRate, 100)}%` }}
              ></div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}