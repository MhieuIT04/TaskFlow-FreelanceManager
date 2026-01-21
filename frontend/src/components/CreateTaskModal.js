import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { X, Plus, User, DollarSign, FileText, Users } from 'lucide-react';

function CreateTaskModal({ authAxios, onClose, onTaskCreated }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignedTo: '',
    paymentAmount: ''
  });
  const [freelancers, setFreelancers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    // Fetch freelancers list
    const fetchFreelancers = async () => {
      try {
        const res = await authAxios.get('/api/tasks/freelancers');
        setFreelancers(res.data);
      } catch (err) {
        console.error('Error fetching freelancers:', err);
      }
    };
    fetchFreelancers();
  }, [authAxios]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});

    try {
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        assignedTo: formData.assignedTo || null,
        paymentAmount: formData.paymentAmount ? parseFloat(formData.paymentAmount) : 0
      };

      if (!payload.title) {
        setErrors({ title: 'Tiêu đề là bắt buộc' });
        setIsLoading(false);
        return;
      }

      const res = await authAxios.post('/api/tasks', payload);
      onTaskCreated(res.data);
      onClose();
    } catch (err) {
      console.error('Error creating task:', err);
      const errorMsg = err.response?.data?.message || 'Có lỗi xảy ra khi tạo task';
      setErrors({ general: errorMsg });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-slide-up">
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center mr-3">
                <Plus className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <CardTitle className="text-xl">Tạo task mới</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">Tạo công việc mới và giao cho freelancer</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-8 w-8"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* General Error */}
            {errors.general && (
              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                <p className="text-sm text-destructive">{errors.general}</p>
              </div>
            )}

            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">
                <FileText className="w-4 h-4 inline mr-2" />
                Tiêu đề task *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                placeholder="Nhập tiêu đề công việc..."
                className={`input-field ${errors.title ? 'border-destructive focus:ring-destructive' : ''}`}
                required
              />
              {errors.title && (
                <p className="text-sm text-destructive mt-1">{errors.title}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">
                <FileText className="w-4 h-4 inline mr-2" />
                Mô tả chi tiết
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Mô tả chi tiết về công việc, yêu cầu, deliverables..."
                rows={4}
                className="input-field resize-none"
              />
            </div>

            {/* Assigned Freelancer */}
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">
                <Users className="w-4 h-4 inline mr-2" />
                Giao cho freelancer
              </label>
              <select
                value={formData.assignedTo}
                onChange={(e) => handleChange('assignedTo', e.target.value)}
                className="input-field"
              >
                <option value="">-- Chọn freelancer (tùy chọn) --</option>
                {freelancers.map(freelancer => (
                  <option key={freelancer._id} value={freelancer._id}>
                    {freelancer.name} ({freelancer.email})
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground mt-1">
                Bạn có thể giao task sau hoặc để freelancer tự nhận
              </p>
            </div>

            {/* Payment Amount */}
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">
                <DollarSign className="w-4 h-4 inline mr-2" />
                Số tiền thanh toán (USD)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.paymentAmount}
                onChange={(e) => handleChange('paymentAmount', e.target.value)}
                placeholder="0.00"
                className="input-field"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Số tiền sẽ được giữ trong escrow khi thanh toán
              </p>
            </div>

            {/* Preview */}
            {formData.title && (
              <div className="bg-muted/50 rounded-lg p-4 border">
                <h4 className="font-semibold text-sm text-foreground mb-2">Xem trước:</h4>
                <div className="bg-card rounded-lg p-4 border">
                  <h5 className="font-semibold text-foreground mb-2">{formData.title}</h5>
                  {formData.description && (
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                      {formData.description}
                    </p>
                  )}
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="outline">Todo</Badge>
                    {formData.paymentAmount && (
                      <Badge variant="secondary">${formData.paymentAmount}</Badge>
                    )}
                    {formData.assignedTo && (
                      <Badge variant="default">
                        <User className="w-3 h-3 mr-1" />
                        Đã giao
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isLoading}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={isLoading || !formData.title.trim()}
                className="min-w-[120px]"
              >
                {isLoading ? (
                  <div className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Đang tạo...
                  </div>
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    Tạo task
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default CreateTaskModal;