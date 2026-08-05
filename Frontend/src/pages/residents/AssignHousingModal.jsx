import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import Modal from '../../components/Modal.jsx';
import Input from '../../components/Input.jsx';
import Select from '../../components/Select.jsx';
import Button from '../../components/Button.jsx';
import { assignHousing, fetchResidentsList } from '../../store/slices/residentSlice.js';
import { useToast } from '../../contexts/ToastContext.jsx';

const AssignHousingModal = ({ isOpen, onClose, profile }) => {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      block: 'A',
      flatNumber: '',
      occupancyType: 'Owner',
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        block: 'A',
        flatNumber: '',
        occupancyType: 'Owner',
      });
    }
  }, [isOpen, reset]);

  const onSubmit = async (data) => {
    if (!profile) return;
    setSubmitting(true);
    try {
      const result = await dispatch(assignHousing({ id: profile._id, data }));
      if (assignHousing.fulfilled.match(result)) {
        showToast('Housing assigned successfully!', 'success');
        dispatch(fetchResidentsList({})); // Auto-refresh list
        onClose();
      } else {
        showToast(result.payload || 'Failed to assign housing', 'error');
      }
    } catch (err) {
      showToast('An unexpected error occurred.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Assign Housing to ${profile?.user?.name || 'Resident'}`}>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Block / Tower"
            options={[
              { value: 'A', label: 'Block A' },
              { value: 'B', label: 'Block B' },
              { value: 'C', label: 'Block C' },
              { value: 'D', label: 'Block D' },
            ]}
            {...register('block')}
          />
          <Input
            label="Flat / House Number"
            type="text"
            placeholder="e.g. 101, 14A"
            error={errors.flatNumber?.message}
            {...register('flatNumber', { required: 'Flat number is required' })}
          />
        </div>

        <Select
          label="Occupancy Type"
          options={[
            { value: 'Owner', label: 'Owner' },
            { value: 'Tenant', label: 'Tenant' },
          ]}
          {...register('occupancyType')}
        />

        <div className="flex justify-end gap-3 mt-6">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={submitting}>
            Assign Housing
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default AssignHousingModal;
