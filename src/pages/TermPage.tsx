import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { TermDetail, TermForm } from '@/components/term';
import { Modal, ConfirmDialog } from '@/components/common';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { useTerm } from '@/hooks/useTerms';
import { termApi } from '@/services/api';
import type { TermFormData } from '@/types';

const TermPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { appendixes, t } = useApp();
  const { success, error } = useToast();
  const { term, refresh } = useTerm(id ? parseInt(id) : undefined);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const termId = id ? parseInt(id) : 0;

  const handleEdit = () => {
    setIsEditModalOpen(true);
  };

  const handleDelete = () => {
    setIsDeleteDialogOpen(true);
  };

  const handleEditSubmit = async (data: TermFormData) => {
    setIsSubmitting(true);
    try {
      await termApi.update(termId, data);
      success(t('Term updated successfully', 'Terme mis à jour avec succès', 'تم تحديث المصطلح بنجاح'));
      setIsEditModalOpen(false);
      refresh();
    } catch (err) {
      error(t('Failed to update term', 'Échec de la mise à jour du terme', 'فشل تحديث المصطلح'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setIsSubmitting(true);
    try {
      await termApi.delete(termId);
      success(t('Term deleted successfully', 'Terme supprimé avec succès', 'تم حذف المصطلح بنجاح'));
      navigate('/browse');
    } catch (err) {
      error(t('Failed to delete term', 'Échec de la suppression du terme', 'فشل حذف المصطلح'));
    } finally {
      setIsSubmitting(false);
      setIsDeleteDialogOpen(false);
    }
  };

  return (
    <div>
      <TermDetail
        termId={termId}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Edit Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={t('Edit Term', 'Modifier le terme', 'تعديل المصطلح')}
        size="xl"
      >
        {term && (
          <TermForm
            initialData={term}
            appendixes={appendixes}
            onSubmit={handleEditSubmit}
            onCancel={() => setIsEditModalOpen(false)}
            isLoading={isSubmitting}
          />
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
        title={t('Delete Term', 'Supprimer le terme', 'حذف المصطلح')}
        message={t(
          'Are you sure you want to delete this term? This action cannot be undone.',
          'Êtes-vous sûr de vouloir supprimer ce terme ? Cette action est irréversible.',
          'هل أنت متأكد من حذف هذا المصطلح؟ لا يمكن التراجع عن هذا الإجراء.'
        )}
        confirmText={t('Delete', 'Supprimer', 'حذف')}
        variant="danger"
        isLoading={isSubmitting}
      />
    </div>
  );
};

export default TermPage;
