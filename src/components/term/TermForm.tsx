import React, { useState, useEffect } from 'react';
import { Save, X } from 'lucide-react';
import { Button, Input, Textarea, Select, Card, Tabs } from '@/components/common';
import { useApp } from '@/context/AppContext';
import type { Term, Appendix, TermFormData } from '@/types';

interface TermFormProps {
  initialData?: Partial<Term>;
  appendixes: Appendix[];
  onSubmit: (data: TermFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
  className?: string;
}

const defaultFormData: TermFormData = {
  ENGLISH: '',
  FRENCH: '',
  ARABIC: '',
  ENGLISHDEFINITION: '',
  FRENCHDEFINITION: '',
  ARABICDEFINITION: '',
  ENGLISHACRONYM: '',
  FRENCHACRONYM: '',
  ARABICACRONYM: '',
  ENGLISHSOCALLED: '',
  FRENCHSOCALLED: '',
  ARABICSOCALLED: '',
  ENGLISHDEFINITIONNBR: null,
  FRENCHDEFINITIONNBR: null,
  ARABICDEFINITIONNBR: null,
  SYNONYMOF: null,
  APPENDIXID: 0,
};

const TermForm: React.FC<TermFormProps> = ({
  initialData,
  appendixes,
  onSubmit,
  onCancel,
  isLoading = false,
  className = '',
}) => {
  const { t } = useApp();
  const [formData, setFormData] = useState<TermFormData>(defaultFormData);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...defaultFormData,
        ENGLISH: initialData.ENGLISH || '',
        FRENCH: initialData.FRENCH || '',
        ARABIC: initialData.ARABIC || '',
        ENGLISHDEFINITION: initialData.ENGLISHDEFINITION || '',
        FRENCHDEFINITION: initialData.FRENCHDEFINITION || '',
        ARABICDEFINITION: initialData.ARABICDEFINITION || '',
        ENGLISHACRONYM: initialData.ENGLISHACRONYM || '',
        FRENCHACRONYM: initialData.FRENCHACRONYM || '',
        ARABICACRONYM: initialData.ARABICACRONYM || '',
        ENGLISHSOCALLED: initialData.ENGLISHSOCALLED || '',
        FRENCHSOCALLED: initialData.FRENCHSOCALLED || '',
        ARABICSOCALLED: initialData.ARABICSOCALLED || '',
        ENGLISHDEFINITIONNBR: initialData.ENGLISHDEFINITIONNBR || null,
        FRENCHDEFINITIONNBR: initialData.FRENCHDEFINITIONNBR || null,
        ARABICDEFINITIONNBR: initialData.ARABICDEFINITIONNBR || null,
        SYNONYMOF: initialData.SYNONYMOF || null,
        APPENDIXID: initialData.APPENDIXID || 0,
      });
    }
  }, [initialData]);

  const handleChange = (field: keyof TermFormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const value = e.target.value;
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.ENGLISH && !formData.FRENCH && !formData.ARABIC) {
      newErrors.ENGLISH = t(
        'At least one term is required',
        'Au moins un terme est requis',
        'مطلوب مصطلح واحد على الأقل'
      );
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  const appendixOptions = [
    { value: 0, label: t('Main Dictionary', 'Dictionnaire principal', 'القاموس الرئيسي') },
    ...appendixes.map(app => ({
      value: app.APPENDIXID,
      label: app.ENGLISHAPPENDIX || app.FRENCHAPPENDIX || app.ARABICAPPENDIX || 'Appendix ' + app.APPENDIXID,
    })),
  ];

  const tabs = [
    {
      id: 'english',
      label: '🇬🇧 ' + t('English', 'Anglais', 'الإنجليزية'),
      content: (
        <div className="space-y-4">
          <Input
            label={t('English Term', 'Terme anglais', 'المصطلح الإنجليزي')}
            value={formData.ENGLISH}
            onChange={handleChange('ENGLISH')}
            error={errors.ENGLISH}
            placeholder={t('Enter English term', 'Entrer le terme anglais', 'أدخل المصطلح الإنجليزي')}
          />
          <Textarea
            label={t('English Definition', 'Définition anglaise', 'التعريف الإنجليزي')}
            value={formData.ENGLISHDEFINITION}
            onChange={handleChange('ENGLISHDEFINITION')}
            placeholder={t('Enter English definition', 'Entrer la définition anglaise', 'أدخل التعريف الإنجليزي')}
            rows={4}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label={t('Acronym', 'Acronyme', 'اختصار')}
              value={formData.ENGLISHACRONYM}
              onChange={handleChange('ENGLISHACRONYM')}
              placeholder="e.g., API"
            />
            <Input
              label={t('Also Called', 'Aussi appelé', 'يسمى أيضا')}
              value={formData.ENGLISHSOCALLED}
              onChange={handleChange('ENGLISHSOCALLED')}
              placeholder={t('Alternative names', 'Noms alternatifs', 'أسماء بديلة')}
            />
          </div>
        </div>
      ),
    },
    {
      id: 'french',
      label: '🇫🇷 ' + t('French', 'Français', 'الفرنسية'),
      content: (
        <div className="space-y-4">
          <Input
            label={t('French Term', 'Terme français', 'المصطلح الفرنسي')}
            value={formData.FRENCH}
            onChange={handleChange('FRENCH')}
            placeholder={t('Enter French term', 'Entrer le terme français', 'أدخل المصطلح الفرنسي')}
          />
          <Textarea
            label={t('French Definition', 'Définition française', 'التعريف الفرنسي')}
            value={formData.FRENCHDEFINITION}
            onChange={handleChange('FRENCHDEFINITION')}
            placeholder={t('Enter French definition', 'Entrer la définition française', 'أدخل التعريف الفرنسي')}
            rows={4}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label={t('Acronym', 'Acronyme', 'اختصار')}
              value={formData.FRENCHACRONYM}
              onChange={handleChange('FRENCHACRONYM')}
              placeholder="ex: API"
            />
            <Input
              label={t('Also Called', 'Aussi appelé', 'يسمى أيضا')}
              value={formData.FRENCHSOCALLED}
              onChange={handleChange('FRENCHSOCALLED')}
              placeholder={t('Alternative names', 'Noms alternatifs', 'أسماء بديلة')}
            />
          </div>
        </div>
      ),
    },
    {
      id: 'arabic',
      label: '🇸🇦 ' + t('Arabic', 'Arabe', 'العربية'),
      content: (
        <div className="space-y-4">
          <Input
            label={t('Arabic Term', 'Terme arabe', 'المصطلح العربي')}
            value={formData.ARABIC}
            onChange={handleChange('ARABIC')}
            placeholder={t('Enter Arabic term', 'Entrer le terme arabe', 'أدخل المصطلح العربي')}
            isRtl
          />
          <Textarea
            label={t('Arabic Definition', 'Définition arabe', 'التعريف العربي')}
            value={formData.ARABICDEFINITION}
            onChange={handleChange('ARABICDEFINITION')}
            placeholder={t('Enter Arabic definition', 'Entrer la définition arabe', 'أدخل التعريف العربي')}
            rows={4}
            isRtl
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label={t('Acronym', 'Acronyme', 'اختصار')}
              value={formData.ARABICACRONYM}
              onChange={handleChange('ARABICACRONYM')}
              placeholder={t('Acronym', 'Acronyme', 'اختصار')}
              isRtl
            />
            <Input
              label={t('Also Called', 'Aussi appelé', 'يسمى أيضا')}
              value={formData.ARABICSOCALLED}
              onChange={handleChange('ARABICSOCALLED')}
              placeholder={t('Alternative names', 'Noms alternatifs', 'أسماء بديلة')}
              isRtl
            />
          </div>
        </div>
      ),
    },
  ];

  return (
    <form onSubmit={handleSubmit} className={className}>
      <Card>
        <Tabs tabs={tabs} defaultTab="english" />

        {/* Additional settings */}
        <div className="mt-6 pt-6 border-t border-secondary-200">
          <h4 className="font-medium text-secondary-700 mb-4">
            {t('Additional Settings', 'Paramètres supplémentaires', 'إعدادات إضافية')}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label={t('Appendix', 'Annexe', 'الملحق')}
              value={formData.APPENDIXID}
              onChange={handleChange('APPENDIXID')}
              options={appendixOptions}
            />
            <Input
              label={t('Synonym Of (Term ID)', 'Synonyme de (ID du terme)', 'مرادف لـ (معرف المصطلح)')}
              type="number"
              value={formData.SYNONYMOF || ''}
              onChange={handleChange('SYNONYMOF')}
              placeholder={t('Enter term ID', 'Entrer l\'ID du terme', 'أدخل معرف المصطلح')}
            />
          </div>
        </div>

        {/* Form actions */}
        <div className="flex items-center justify-end gap-3 mt-6 pt-6 border-t border-secondary-200">
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            disabled={isLoading}
            leftIcon={<X className="w-4 h-4" />}
          >
            {t('Cancel', 'Annuler', 'إلغاء')}
          </Button>
          <Button
            type="submit"
            isLoading={isLoading}
            leftIcon={<Save className="w-4 h-4" />}
          >
            {initialData?.TERMID
              ? t('Update Term', 'Mettre à jour le terme', 'تحديث المصطلح')
              : t('Create Term', 'Créer le terme', 'إنشاء المصطلح')
            }
          </Button>
        </div>
      </Card>
    </form>
  );
};

export default TermForm;
