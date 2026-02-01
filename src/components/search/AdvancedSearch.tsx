import React, { useState } from 'react';
import { Search, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Card } from '@/components/common';
import { useApp } from '@/context/AppContext';

interface AdvancedSearchProps {
  onSearch?: (params: Record<string, string>) => void;
  className?: string;
}

const AdvancedSearch: React.FC<AdvancedSearchProps> = ({
  onSearch,
  className = '',
}) => {
  const navigate = useNavigate();
  const { t } = useApp();
  
  const [formData, setFormData] = useState({
    english: '',
    french: '',
    arabic: '',
    englishDef: '',
    frenchDef: '',
    arabicDef: '',
  });
  
  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const params = Object.entries(formData)
      .filter(([_, value]) => value.trim() !== '')
      .reduce((acc, [key, value]) => ({ ...acc, [key]: value.trim() }), {});
    
    if (Object.keys(params).length === 0) return;
    
    if (onSearch) {
      onSearch(params);
    } else {
      const searchParams = new URLSearchParams(params);
      navigate('/search/advanced?' + searchParams.toString());
    }
  };
  
  const handleReset = () => {
    setFormData({
      english: '',
      french: '',
      arabic: '',
      englishDef: '',
      frenchDef: '',
      arabicDef: '',
    });
  };
  
  const hasInput = Object.values(formData).some(v => v.trim() !== '');
  
  return (
    <Card
      title={t('Advanced Search', 'Recherche avancée', 'بحث متقدم')}
      className={className}
    >
      <form onSubmit={handleSubmit}>
        <div className="space-y-6">
          <div>
            <h4 className="text-sm font-medium text-secondary-700 mb-3">
              {t('Search in Terms', 'Rechercher dans les termes', 'البحث في المصطلحات')}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label={t('English Term', 'Terme anglais', 'المصطلح الإنجليزي')}
                value={formData.english}
                onChange={handleChange('english')}
                placeholder={t('Enter English term', 'Entrer le terme anglais', 'أدخل المصطلح الإنجليزي')}
              />
              <Input
                label={t('French Term', 'Terme français', 'المصطلح الفرنسي')}
                value={formData.french}
                onChange={handleChange('french')}
                placeholder={t('Enter French term', 'Entrer le terme français', 'أدخل المصطلح الفرنسي')}
              />
              <Input
                label={t('Arabic Term', 'Terme arabe', 'المصطلح العربي')}
                value={formData.arabic}
                onChange={handleChange('arabic')}
                placeholder={t('Enter Arabic term', 'Entrer le terme arabe', 'أدخل المصطلح العربي')}
                isRtl
              />
            </div>
          </div>
          
          <div>
            <h4 className="text-sm font-medium text-secondary-700 mb-3">
              {t('Search in Definitions', 'Rechercher dans les définitions', 'البحث في التعريفات')}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label={t('English Definition', 'Définition anglaise', 'التعريف الإنجليزي')}
                value={formData.englishDef}
                onChange={handleChange('englishDef')}
                placeholder={t('Search in English definitions', 'Rechercher dans les définitions anglaises', 'البحث في التعريفات الإنجليزية')}
              />
              <Input
                label={t('French Definition', 'Définition française', 'التعريف الفرنسي')}
                value={formData.frenchDef}
                onChange={handleChange('frenchDef')}
                placeholder={t('Search in French definitions', 'Rechercher dans les définitions françaises', 'البحث في التعريفات الفرنسية')}
              />
              <Input
                label={t('Arabic Definition', 'Définition arabe', 'التعريف العربي')}
                value={formData.arabicDef}
                onChange={handleChange('arabicDef')}
                placeholder={t('Search in Arabic definitions', 'Rechercher dans les définitions arabes', 'البحث في التعريفات العربية')}
                isRtl
              />
            </div>
          </div>
          
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-secondary-100">
            <Button
              type="button"
              variant="ghost"
              onClick={handleReset}
              disabled={!hasInput}
              leftIcon={<RotateCcw className="w-4 h-4" />}
            >
              {t('Reset', 'Réinitialiser', 'إعادة تعيين')}
            </Button>
            <Button
              type="submit"
              disabled={!hasInput}
              leftIcon={<Search className="w-4 h-4" />}
            >
              {t('Search', 'Rechercher', 'بحث')}
            </Button>
          </div>
        </div>
      </form>
    </Card>
  );
};

export default AdvancedSearch;
