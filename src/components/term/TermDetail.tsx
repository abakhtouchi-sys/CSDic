import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Edit, Trash2, BookOpen,
  Paperclip, Copy, ExternalLink
} from 'lucide-react';
import { useTerm } from '@/hooks/useTerms';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { Button, LoadingPage, EmptyState } from '@/components/common';
import TermRelations from './TermRelations';
import { formatFullTerm } from '@/utils/formatters';
import type { Language, TermWithRelations } from '@/types';

interface TermDetailProps {
  termId: number;
  onEdit?: () => void;
  onDelete?: () => void;
  showBackButton?: boolean;
  className?: string;
}

const TermDetail: React.FC<TermDetailProps> = ({
  termId,
  onEdit,
  onDelete,
  showBackButton = true,
  className = '',
}) => {
  const navigate = useNavigate();
  const { term, isLoading, error } = useTerm(termId);
  const { displaySettings, t } = useApp();
  const { success } = useToast();

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    success(t('Copied to clipboard', 'Copié dans le presse-papiers', 'تم النسخ'));
  };

  if (isLoading) {
    return <LoadingPage message={t('Loading term...', 'Chargement du terme...', 'جاري تحميل المصطلح...')} />;
  }

  if (error || !term) {
    return (
      <EmptyState
        icon="file"
        title={t('Term not found', 'Terme non trouvé', 'المصطلح غير موجود')}
        description={error || t('The requested term could not be found.', 'Le terme demandé est introuvable.', 'لم يتم العثور على المصطلح المطلوب.')}
        action={
          <Button onClick={() => navigate(-1)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
            {t('Go Back', 'Retour', 'رجوع')}
          </Button>
        }
        className={className}
      />
    );
  }

  const renderLanguageSection = (
    langKey: Language,
    termValue: string | null,
    definition: string | null,
    acronym: string | null,
    socalled: string | null,
    isRtl: boolean,
    typedTerm: TermWithRelations
  ) => {
    const langConfig = displaySettings.languages[langKey];
    if (!langConfig || !langConfig.visible) return null;
    if (!termValue && !definition) return null;

    const langLabel = {
      ENGLISH: { en: 'English', icon: '🇬🇧' },
      FRENCH: { en: 'French', icon: '🇫🇷' },
      ARABIC: { en: 'Arabic', icon: '🇸🇦' },
    }[langKey];

    return (
      <div key={langKey} className={'p-6 rounded-xl bg-white border border-secondary-200 shadow-sm ' + (isRtl ? 'text-right' : '')}>
        <div className={'flex items-center gap-2 mb-4 border-b border-secondary-100 pb-2 ' + (isRtl ? 'flex-row-reverse' : '')}>
          <span className="text-xl">{langLabel.icon}</span>
          <h4 className="font-bold text-secondary-900">{langLabel.en}</h4>
        </div>

        <div className="space-y-6">
          {termValue && (
            <div className="space-y-1">
              <div className={'flex items-center justify-between gap-4 ' + (isRtl ? 'flex-row-reverse' : '')}>
                <h3 className={'text-2xl font-black text-secondary-900 ' + (isRtl ? 'font-arabic' : '')}>
                  {formatFullTerm(termValue, acronym, socalled, isRtl)}
                </h3>
                <button
                  onClick={() => copyToClipboard(termValue)}
                  className="p-1.5 rounded-lg text-secondary-400 hover:text-primary-600 hover:bg-primary-50 transition-all flex-shrink-0"
                  title={t('Copy', 'Copier', 'نسخ')}
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {definition && langConfig.fields.definition && (
            <div className="bg-secondary-50 p-4 rounded-lg border border-secondary-100">
              <p className={'text-secondary-700 leading-relaxed text-lg ' + (isRtl ? 'font-arabic' : '')}>
                {definition}
              </p>
            </div>
          )}

          {/* Language Specific Relations */}
          <TermRelations
            term={typedTerm}
            fields={langConfig.fields}
            language={langKey}
            variant="list"
            className="mt-6 pt-6 border-t border-secondary-100"
          />

          {/* Attachments - check if visible for this language */}
          {langConfig.fields.attachments && typedTerm.attachments && typedTerm.attachments.length > 0 && (
            <div className="mt-6 pt-6 border-t border-secondary-100">
              <div className={'flex items-center gap-2 mb-3 text-sm font-semibold text-secondary-500 uppercase tracking-wider ' + (isRtl ? 'flex-row-reverse' : '')}>
                <Paperclip className="w-4 h-4" />
                <span>{t('Illustrations & Attachments', 'Illustrations et Pièces jointes', 'الرسومات والمرفقات')}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {typedTerm.attachments.map((att) => {
                  const link = (langKey === 'ENGLISH' ? att.ENGLISHLINK : langKey === 'FRENCH' ? att.FRENCHLINK : att.ARABICLINK) || att.ENGLISHLINK;
                  const title = (langKey === 'ENGLISH' ? att.ENGLISHTITLE : langKey === 'FRENCH' ? att.FRENCHTITLE : att.ARABICTITLE) || att.ENGLISHTITLE || 'Illustration';

                  if (!link) return null;

                  // Check if it's an image
                  const isImage = /\.(jpg|jpeg|png|gif|svg|webp)$/i.test(link);
                  const imageUrl = link.startsWith('http') ? link : `/files/${link}`;

                  if (isImage) {
                    return (
                      <div key={att.ATTACHEDID} className="space-y-2">
                        <div className="rounded-lg overflow-hidden border border-secondary-200 bg-secondary-50 flex items-center justify-center p-2">
                          <img
                            src={imageUrl}
                            alt={title}
                            className="max-w-full h-auto object-contain rounded shadow-sm hover:scale-105 transition-transform"
                          />
                        </div>
                        <p className="text-xs text-center text-secondary-500 font-medium truncate">{title}</p>
                      </div>
                    );
                  }

                  return (
                    <a
                      key={att.ATTACHEDID}
                      href={imageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={'flex items-center gap-2 p-3 rounded-lg bg-white border border-secondary-200 hover:border-primary-300 hover:text-primary-600 transition-all shadow-sm ' + (isRtl ? 'flex-row-reverse' : '')}
                    >
                      <ExternalLink className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate flex-1 font-medium">{title}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={className}>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          {showBackButton && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(-1)}
              leftIcon={<ArrowLeft className="w-4 h-4" />}
            >
              {t('Back', 'Retour', 'رجوع')}
            </Button>
          )}
          <div>
            <div className="flex items-center gap-3">
              <BookOpen className="w-6 h-6 text-primary-600" />
              <h1 className="text-2xl font-black text-secondary-900">
                {t('Term Details', 'Détails du terme', 'تفاصيل المصطلح')}
              </h1>
            </div>
            <p className="text-sm text-secondary-500 font-medium">ID: {term.TERMID}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {onEdit && (
            <Button
              variant="outline"
              size="sm"
              onClick={onEdit}
              leftIcon={<Edit className="w-4 h-4" />}
            >
              {t('Edit', 'Modifier', 'تعديل')}
            </Button>
          )}
          {onDelete && (
            <Button
              variant="danger"
              size="sm"
              onClick={onDelete}
              leftIcon={<Trash2 className="w-4 h-4" />}
            >
              {t('Delete', 'Supprimer', 'حذف')}
            </Button>
          )}
        </div>
      </div>

      {/* Main content - stacked language sections */}
      <div className="grid grid-cols-1 gap-8">
        {renderLanguageSection('ENGLISH', term.ENGLISH, term.ENGLISHDEFINITION, term.ENGLISHACRONYM, term.ENGLISHSOCALLED, false, term as TermWithRelations)}
        {renderLanguageSection('FRENCH', term.FRENCH, term.FRENCHDEFINITION, term.FRENCHACRONYM, term.FRENCHSOCALLED, false, term as TermWithRelations)}
        {renderLanguageSection('ARABIC', term.ARABIC, term.ARABICDEFINITION, term.ARABICACRONYM, term.ARABICSOCALLED, true, term as TermWithRelations)}
      </div>
    </div>
  );
};

export default TermDetail;
