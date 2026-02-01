import React, { useState, useEffect } from 'react';
import { Database, TrendingUp, Layers, Paperclip, Share2, RefreshCw, ArrowLeft, BarChart2 } from 'lucide-react';
import { PageHeader } from '@/components/layout';
import { Card, Button, LoadingPage, Badge } from '@/components/common';
import { useApp } from '@/context/AppContext';
import { importApi, appendixApi } from '@/services/api';
import type { DatabaseStats, Appendix } from '@/types';
import { useNavigate } from 'react-router-dom';

const StatisticsPage: React.FC = () => {
    const { t } = useApp();
    const navigate = useNavigate();
    const [stats, setStats] = useState<DatabaseStats | null>(null);
    const [apps, setApps] = useState<Appendix[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [statsData, appendixData] = await Promise.all([
                importApi.getStats(),
                appendixApi.getAll()
            ]);
            setStats(statsData);
            setApps(appendixData);
        } catch (err) {
            console.error('Failed to fetch statistics:', err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    if (isLoading) {
        return <LoadingPage message={t('Loading statistics...', 'Chargement des statistiques...', 'جاري تحميل الإحصائيات...')} />;
    }

    const statCards = [
        {
            title: t('Total Terms', 'Total des termes', 'إجمالي المصطلحات'),
            value: stats?.totalTerms || 0,
            icon: <Database className="w-6 h-6 text-blue-500" />,
            color: 'bg-blue-50',
        },
        {
            title: t('Appendixes', 'Annexes', 'الملاحق'),
            value: stats?.totalAppendixes || 0,
            icon: <Layers className="w-6 h-6 text-purple-500" />,
            color: 'bg-purple-50',
        },
        {
            title: t('Relationships', 'Relations', 'العلاقات'),
            value: stats?.totalRelations || 0,
            icon: <Share2 className="w-6 h-6 text-emerald-500" />,
            color: 'bg-emerald-50',
        },
        {
            title: t('Attachments', 'Pièces jointes', 'المرفقات'),
            value: stats?.totalAttachments || 0,
            icon: <Paperclip className="w-6 h-6 text-amber-500" />,
            color: 'bg-amber-50',
        },
    ];

    const totalTerms = stats?.totalTerms || 0;
    const totalAppendixes = stats?.totalAppendixes || 0;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(-1)}
                        leftIcon={<ArrowLeft className="w-4 h-4" />}
                    >
                        {t('Back', 'Retour', 'رجوع')}
                    </Button>
                    <PageHeader
                        title={t('Database Statistics', 'Statistiques de la base', 'إحصائيات قاعدة البيانات')}
                        subtitle={t('Overview of dictionary content and distribution', 'Aperçu du contenu et de sa distribution', 'نظرة عامة على محتوى القاموس وتوزيعه')}
                        className="!mb-0"
                    />
                </div>
                <Button
                    variant="outline"
                    onClick={fetchData}
                    leftIcon={<RefreshCw className="w-4 h-4" />}
                >
                    {t('Refresh', 'Actualiser', 'تحديث')}
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((card, idx) => (
                    <Card key={idx} className={`${card.color} border-none shadow-sm`}>
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-secondary-500 text-sm font-medium mb-1">{card.title}</p>
                                <h3 className="text-3xl font-black text-secondary-900">{card.value.toLocaleString()}</h3>
                            </div>
                            <div className="p-2 bg-white rounded-lg shadow-xs">
                                {card.icon}
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <Card
                    className="lg:col-span-2"
                    title={t('Terms by Appendix', 'Termes par Annexe', 'المصطلحات حسب الملحق')}
                    subtitle={t('Distribution of terminology across categories', 'Distribution de la terminologie par catégorie', 'توزيع المصطلحات عبر الفئات')}
                >
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="text-left border-b border-secondary-100">
                                    <th className="pb-3 font-semibold text-secondary-600 px-4">{t('Appendix', 'Annexe', 'الملحق')}</th>
                                    <th className="pb-3 font-semibold text-secondary-600 px-4 text-center">{t('Count', 'Nombre', 'العدد')}</th>
                                    <th className="pb-3 font-semibold text-secondary-600 px-4 text-right">{t('Percentage', 'Pourcentage', 'النسبة')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-secondary-50">
                                {apps.map((app) => (
                                    <tr key={app.APPENDIXID} className="hover:bg-secondary-50 transition-colors">
                                        <td className="py-4 px-4 font-medium text-secondary-900">
                                            {app.ENGLISHAPPENDIX || app.FRENCHAPPENDIX || app.ARABICAPPENDIX}
                                        </td>
                                        <td className="py-4 px-4 text-center">
                                            <Badge variant="info">{app.termCount || 0}</Badge>
                                        </td>
                                        <td className="py-4 px-4 text-right font-mono text-secondary-600">
                                            {totalTerms > 0 ? (((app.termCount || 0) / totalTerms) * 100).toFixed(1) : 0}%
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>

                <div className="space-y-6">
                    <Card
                        title={t('Database Info', 'Infos Base', 'معلومات قاعدة البيانات')}
                    >
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-3 bg-secondary-50 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <TrendingUp className="w-5 h-5 text-secondary-400" />
                                    <span className="text-sm text-secondary-600">{t('Growth Rate', 'Taux de croissance', 'معدل النمو')}</span>
                                </div>
                                <span className="font-bold text-secondary-900">+2.4%</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-secondary-50 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <BarChart2 className="w-5 h-5 text-secondary-400" />
                                    <span className="text-sm text-secondary-600">{t('Avg per Appendix', 'Moyenne par Annexe', 'المتوسط لكل ملحق')}</span>
                                </div>
                                <span className="font-bold text-secondary-900">
                                    {totalAppendixes > 0 ? (totalTerms / totalAppendixes).toFixed(0) : 0}
                                </span>
                            </div>
                        </div>
                    </Card>

                    <div className="p-6 bg-primary-600 rounded-2xl text-white shadow-lg overflow-hidden relative group">
                        <div className="relative z-10">
                            <h4 className="text-lg font-bold mb-2">{t('Need to Export?', 'Besoin d\'exporter ?', 'هل تحتاج للتصدير؟')}</h4>
                            <p className="text-primary-100 text-sm mb-4 leading-relaxed">
                                {t('You can download these statistics and the entire database from the administration panel.', 'Vous pouvez télécharger ces stats et toute la base depuis le panneau admin.', 'يمكنك تحميل هذه الإحصائيات وقاعدة البيانات كاملة من لوحة الإدارة.')}
                            </p>
                            <Button
                                variant="primary"
                                className="bg-white text-primary-600 hover:bg-primary-50 !border-none"
                                onClick={() => navigate('/admin')}
                            >
                                {t('Go to Admin', 'Aller à l\'Admin', 'اذهب للإدارة')}
                            </Button>
                        </div>
                        <Database className="absolute -right-6 -bottom-6 w-32 h-32 text-primary-500 opacity-20 group-hover:scale-110 transition-transform" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StatisticsPage;
