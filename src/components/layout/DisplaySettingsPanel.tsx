import React from 'react';
import { useApp } from '@/context/AppContext';
import { Checkbox } from '@/components/common';
import { LANGUAGE_LABELS, FIELD_LABELS, type Language, type FieldVisibility } from '@/types';

interface DisplaySettingsPanelProps {
    className?: string;
}

const DisplaySettingsPanel: React.FC<DisplaySettingsPanelProps> = ({ className = '' }) => {
    const { displaySettings, updateDisplaySettings, t } = useApp();

    const handleFieldToggle = (lang: Language, field: keyof FieldVisibility) => {
        const currentLanguages = displaySettings.languages;
        updateDisplaySettings({
            languages: {
                ...currentLanguages,
                [lang]: {
                    ...currentLanguages[lang],
                    fields: {
                        ...currentLanguages[lang].fields,
                        [field]: !currentLanguages[lang].fields[field],
                    },
                },
            },
        });
    };

    const renderLanguageSection = (lang: Language) => {
        const langConfig = displaySettings.languages[lang];
        if (!langConfig.visible) return null;

        const labels = LANGUAGE_LABELS[lang];

        return (
            <div key={lang} className="bg-secondary-50 p-3 rounded-xl border border-secondary-100 space-y-3">
                <div className="flex items-center gap-2 border-b border-secondary-200 pb-2 mb-1">
                    <span className="text-base">{lang === 'ENGLISH' ? '🇬🇧' : lang === 'FRENCH' ? '🇫🇷' : '🇸🇦'}</span>
                    <h4 className="font-bold text-secondary-900 text-xs">{t(labels.en, labels.fr, labels.ar)}</h4>
                </div>

                {langConfig.fields && (
                    <div className="grid grid-cols-2 gap-2">
                        {(Object.keys(FIELD_LABELS) as Array<keyof FieldVisibility>)
                            .filter(field => field !== 'appendix')
                            .map((field) => (
                                <Checkbox
                                    key={`${lang}-${field}`}
                                    id={`field-${lang}-${field}`}
                                    label={t(FIELD_LABELS[field].en, FIELD_LABELS[field].fr, FIELD_LABELS[field].ar)}
                                    checked={!!langConfig.fields[field]}
                                    onChange={() => handleFieldToggle(lang, field)}
                                    className="text-[10px]"
                                />
                            ))}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className={`p-4 space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar ${className}`}>
            <div className="space-y-4">
                {(['ENGLISH', 'FRENCH', 'ARABIC'] as Language[]).map(renderLanguageSection)}
            </div>
        </div>
    );
};

export default DisplaySettingsPanel;
