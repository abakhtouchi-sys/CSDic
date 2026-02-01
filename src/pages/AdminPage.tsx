import React, { useState, useRef } from 'react';
import { Plus, Upload, Download, Database, Layers, FileJson, FileText } from 'lucide-react';
import { PageHeader } from '@/components/layout';
import { TermForm, TermList } from '@/components/term';
import { Card, Button, Tabs, Modal, EmptyState, LoadingSpinner } from '@/components/common';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { useTerms } from '@/hooks/useTerms';
import { termApi, importApi, appendixApi, exportApi } from '@/services/api';
import type { TermFormData, DatabaseStats } from '@/types';
import wordExport from '@/utils/wordExport';
import excelExport from '@/utils/excelExport';
import sqlExport from '@/utils/sqlExport';

const AdminPage: React.FC = () => {
  const { appendixes, displaySettings, t } = useApp();
  const { success, error } = useToast();
  const { terms, pagination, isLoading, setPage, refresh } = useTerms({ autoLoad: true });

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stats, setStats] = useState<DatabaseStats | null>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isExportingWord, setIsExportingWord] = useState(false);
  const [isExportingJson, setIsExportingJson] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const [isExportingSql, setIsExportingSql] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadStats = async () => {
    setIsLoadingStats(true);
    try {
      const data = await importApi.getStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load stats:', err);
    } finally {
      setIsLoadingStats(false);
    }
  };

  const handleCreateTerm = async (data: TermFormData) => {
    setIsSubmitting(true);
    try {
      await termApi.create(data);
      success(t('Term created successfully', 'Terme créé avec succès', 'تم إنشاء المصطلح بنجاح'));
      setIsCreateModalOpen(false);
      refresh();
    } catch (err) {
      error(t('Failed to create term', 'Échec de la création du terme', 'فشل إنشاء المصطلح'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    try {
      const result = await importApi.execute(file);
      success(t(
        `Successfully imported ${result.importedCount} terms`,
        `${result.importedCount} termes importés avec succès`,
        `تم استيراد ${result.importedCount} مصطلح بنجاح`
      ));
      loadStats();
      refresh();
    } catch (err) {
      error(t('Failed to import data', 'Échec de l\'importation des données', 'فشل استيراد البيانات'));
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleWordExport = async () => {
    setIsExportingWord(true);
    try {
      // 1. Fetch all appendixes first to know which ones to loop over
      const allApps = await appendixApi.getAll();

      // 2. Fetch main terms and appendix terms in parallel
      const [mainTerms, configAppendixes] = await Promise.all([
        termApi.exportAll({ appendixId: 'main', sortBy: displaySettings.sortLanguage }),
        Promise.all(allApps.map(async (app) => {
          const terms = await termApi.exportAll({
            appendixId: app.APPENDIXID,
            sortBy: displaySettings.sortLanguage
          });
          return { ...app, terms };
        }))
      ]);

      await wordExport({
        terms: mainTerms,
        appendixes: configAppendixes as any,
        displaySettings: displaySettings,
        orderLanguage: displaySettings.sortLanguage,
        title: t('Multilingual Dictionary', 'Dictionnaire multilingue', 'القاموس متعدد اللغات')
      });

      success(t('Word document exported successfully', 'Document Word exporté avec succès', 'تم تصدير مستند Word بنجاح'));
    } catch (err) {
      console.error('Export failed:', err);
      error(t('Failed to export Word document', 'Échec de l\'exportation du document Word', 'فشل تصدير مستند Word'));
    } finally {
      setIsExportingWord(false);
    }
  };

  const handleJsonExport = async () => {
    setIsExportingJson(true);
    try {
      const data = await exportApi.getJsonExport();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const date = new Date().toISOString().split('T')[0];
      link.href = url;
      link.download = `dictionary_export_${date}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      success(t('JSON data exported successfully', 'Données JSON exportées avec succès', 'تم تصدير بيانات JSON بنجاح'));
    } catch (err) {
      console.error('JSON export failed:', err);
      error(t('Failed to export JSON data', 'Échec de l\'exportation des données JSON', 'فشل تصدير بيانات JSON'));
    } finally {
      setIsExportingJson(false);
    }
  };

  const handleExcelExport = async () => {
    setIsExportingExcel(true);
    try {
      const data = await exportApi.getJsonExport();
      const date = new Date().toISOString().split('T')[0];
      await excelExport(data, `dictionary_export_${date}.xlsx`);
      success(t('Excel file exported successfully', 'Fichier Excel exporté avec succès', 'تم تصدير ملف Excel بنجاح'));
    } catch (err) {
      console.error('Excel export failed:', err);
      error(t('Failed to export Excel file', 'Échec de l\'exportation du fichier Excel', 'فشل تصدير ملف Excel'));
    } finally {
      setIsExportingExcel(false);
    }
  };

  const handleSqlExport = async () => {
    setIsExportingSql(true);
    try {
      const data = await exportApi.getJsonExport();
      const date = new Date().toISOString().split('T')[0];
      await sqlExport(data, `dictionary_export_${date}.sql`);
      success(t('SQL file exported successfully', 'Fichier SQL exporté avec succès', 'تم تصدير ملف SQL بنجاح'));
    } catch (err) {
      console.error('SQL export failed:', err);
      error(t('Failed to export SQL file', 'Échec de l\'exportation du fichier SQL', 'فشل تصدير ملف SQL'));
    } finally {
      setIsExportingSql(false);
    }
  };

  const tabs = [
    {
      id: 'terms',
      label: t('Terms', 'Termes', 'المصطلحات'),
      icon: <FileText className="w-4 h-4" />,
      content: (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-secondary-900">
              {t('All Terms', 'Tous les termes', 'جميع المصطلحات')}
            </h3>
            <Button
              size="sm"
              onClick={() => setIsCreateModalOpen(true)}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              {t('Add Term', 'Ajouter un terme', 'إضافة مصطلح')}
            </Button>
          </div>

          <TermList
            terms={terms}
            isLoading={isLoading}
            pagination={pagination}
            onPageChange={setPage}
            viewMode="table"
          />
        </div>
      ),
    },
    {
      id: 'appendixes',
      label: t('Appendixes', 'Annexes', 'الملاحق'),
      icon: <Layers className="w-4 h-4" />,
      content: (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-secondary-900">
              {t('Appendixes', 'Annexes', 'الملاحق')}
            </h3>
            <Button size="sm" leftIcon={<Plus className="w-4 h-4" />}>
              {t('Add Appendix', 'Ajouter une annexe', 'إضافة ملحق')}
            </Button>
          </div>

          {appendixes.length === 0 ? (
            <EmptyState
              icon="database"
              title={t('No appendixes yet', 'Aucune annexe pour le moment', 'لا توجد ملاحق بعد')}
            />
          ) : (
            <div className="space-y-2">
              {appendixes.map((app) => (
                <Card key={app.APPENDIXID}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-secondary-900">
                        {app.ENGLISHAPPENDIX || app.FRENCHAPPENDIX || app.ARABICAPPENDIX}
                      </h4>
                      <p className="text-sm text-secondary-500">
                        ID: {app.APPENDIXID} | Order: {app.APPENDIXORDER || 0}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm">
                      {t('Edit', 'Modifier', 'تعديل')}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'import',
      label: t('Import/Export', 'Import/Export', 'استيراد/تصدير'),
      icon: <Upload className="w-4 h-4" />,
      content: (
        <div className="space-y-6">
          <Card title={t('Import Data', 'Importer des données', 'استيراد البيانات')}>
            <p className="text-sm text-secondary-600 mb-4">
              {t(
                'Import terms from JSON files.',
                'Importez des termes depuis des fichiers JSON.',
                'استيراد المصطلحات من ملفات JSON.'
              )}
            </p>
            <div className="flex gap-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept=".json"
                className="hidden"
              />
              <Button
                variant="outline"
                leftIcon={<FileJson className="w-4 h-4" />}
                onClick={() => fileInputRef.current?.click()}
                isLoading={isImporting}
              >
                {t('Upload JSON File', 'Télécharger un fichier JSON', 'رفع ملف JSON')}
              </Button>
            </div>
          </Card>

          <Card title={t('Export Data', 'Exporter des données', 'تصدير البيانات')}>
            <p className="text-sm text-secondary-600 mb-4">
              {t(
                'Export dictionary data to various formats.',
                'Exportez les données du dictionnaire vers différents formats.',
                'تصدير بيانات القاموس إلى تنسيقات مختلفة.'
              )}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                leftIcon={<Download className="w-4 h-4" />}
                onClick={handleJsonExport}
                isLoading={isExportingJson}
              >
                JSON
              </Button>
              <Button
                variant="outline"
                leftIcon={<Download className="w-4 h-4" />}
                onClick={handleExcelExport}
                isLoading={isExportingExcel}
              >
                Excel
              </Button>
              <Button
                variant="outline"
                leftIcon={<Download className="w-4 h-4" />}
                onClick={handleSqlExport}
                isLoading={isExportingSql}
              >
                SQL
              </Button>
              <Button
                variant="outline"
                leftIcon={<FileText className="w-4 h-4" />}
                onClick={handleWordExport}
                isLoading={isExportingWord}
              >
                Word
              </Button>
            </div>
          </Card>
        </div>
      ),
    },
    {
      id: 'stats',
      label: t('Statistics', 'Statistiques', 'الإحصائيات'),
      icon: <Database className="w-4 h-4" />,
      content: (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-secondary-900">
              {t('Database Statistics', 'Statistiques de la base de données', 'إحصائيات قاعدة البيانات')}
            </h3>
            <Button variant="outline" size="sm" onClick={loadStats} isLoading={isLoadingStats}>
              {t('Refresh', 'Actualiser', 'تحديث')}
            </Button>
          </div>

          {isLoadingStats ? (
            <div className="flex justify-center py-8">
              <LoadingSpinner size="lg" />
            </div>
          ) : stats ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <p className="text-sm text-secondary-500">{t('Total Terms', 'Total des termes', 'إجمالي المصطلحات')}</p>
                  <p className="text-2xl font-bold text-secondary-900">{stats.totalTerms}</p>
                </Card>
                <Card>
                  <p className="text-sm text-secondary-500">{t('Appendixes', 'Annexes', 'الملاحق')}</p>
                  <p className="text-2xl font-bold text-secondary-900">{stats.totalAppendixes}</p>
                </Card>
                <Card>
                  <p className="text-sm text-secondary-500">{t('Definitions', 'Définitions', 'التعريفات')}</p>
                  <p className="text-2xl font-bold text-secondary-900">{stats.totalDefinitions || 0}</p>
                </Card>
                <Card>
                  <p className="text-sm text-secondary-500">{t('Acronyms', 'Acronymes', 'الاختصارات')}</p>
                  <p className="text-2xl font-bold text-secondary-900">{stats.totalAcronyms || 0}</p>
                </Card>
              </div>

              <Card title={t('Cross-references', 'Références croisées', 'الإحالات المرجعية')}>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div>
                    <p className="text-sm text-secondary-500">{t('Synonyms', 'Synonymes', 'المرادفات')}</p>
                    <p className="text-xl font-bold text-secondary-900">{stats.totalSynonyms || 0}</p>
                  </div>
                  <div>
                    <p className="text-sm text-secondary-500">{t('See also', 'Voir aussi', 'انظر أيضا')}</p>
                    <p className="text-xl font-bold text-secondary-900">{stats.totalSeeAlso || 0}</p>
                  </div>
                  <div>
                    <p className="text-sm text-secondary-500">{t('Compare to', 'Comparer à', 'قارن مع')}</p>
                    <p className="text-xl font-bold text-secondary-900">{stats.totalCompareTo || 0}</p>
                  </div>
                  <div>
                    <p className="text-sm text-secondary-500">{t('Topics', 'Sujets', 'المواضيع')}</p>
                    <p className="text-xl font-bold text-secondary-900">{stats.totalTopics || 0}</p>
                  </div>
                  <div>
                    <p className="text-sm text-secondary-500">{t('Attachments', 'Pièces jointes', 'المرفقات')}</p>
                    <p className="text-xl font-bold text-secondary-900">{stats.totalAttachments || 0}</p>
                  </div>
                </div>
              </Card>
            </div>
          ) : (
            <EmptyState
              icon="database"
              title={t('No statistics', 'Pas de statistiques', 'لا توجد إحصائيات')}
              action={
                <Button onClick={loadStats}>
                  {t('Load Statistics', 'Charger les statistiques', 'تحميل الإحصائيات')}
                </Button>
              }
            />
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title={t('Administration', 'Administration', 'الإدارة')}
        subtitle={t('Manage dictionary content', 'Gérer le contenu du dictionnaire', 'إدارة محتوى القاموس')}
      />

      <Tabs tabs={tabs} defaultTab="terms" />

      {/* Create Term Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title={t('Create New Term', 'Créer un nouveau terme', 'إنشاء مصطلح جديد')}
        size="xl"
      >
        <TermForm
          appendixes={appendixes}
          onSubmit={handleCreateTerm}
          onCancel={() => setIsCreateModalOpen(false)}
          isLoading={isSubmitting}
        />
      </Modal>
    </div>
  );
};

export default AdminPage;
