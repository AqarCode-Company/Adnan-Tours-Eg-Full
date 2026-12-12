'use client';

import { useState, type SyntheticEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { PublicationStatus, TransmissionType, type CarDto } from '@adnan-tours/shared-types';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useDashboardToast } from '@/components/ui/ToastProvider';
import { useDashboardAuth } from '@/lib/auth-context';

export default function CarsAdminPage() {
  const { api, user, hasPermission } = useDashboardAuth();
  const { pushToast } = useDashboardToast();
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CarDto | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<CarDto | null>(null);

  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState(2026);
  const [transmission, setTransmission] = useState<TransmissionType>(TransmissionType.Automatic);
  const [passengerCapacity, setPassengerCapacity] = useState(4);
  const [luggageCapacity, setLuggageCapacity] = useState(2);
  const [dailyPrice, setDailyPrice] = useState('');
  const [currencyCode, setCurrencyCode] = useState('EGP');
  const [status, setStatus] = useState<PublicationStatus>(PublicationStatus.Draft);

  const { data: cars = [], isLoading } = useQuery({
    queryKey: ['admin-cars'],
    queryFn: () => api.listAdminCars(),
    enabled: Boolean(user),
  });

  const openCreate = () => {
    setEditing(null);
    setMake('');
    setModel('');
    setYear(2026);
    setTransmission(TransmissionType.Automatic);
    setPassengerCapacity(4);
    setLuggageCapacity(2);
    setDailyPrice('');
    setCurrencyCode('EGP');
    setStatus(PublicationStatus.Draft);
    setModalOpen(true);
  };

  const openEdit = (car: CarDto) => {
    setEditing(car);
    setMake(car.make);
    setModel(car.model);
    setYear(car.year);
    setTransmission(car.transmission);
    setPassengerCapacity(car.passengerCapacity);
    setLuggageCapacity(car.luggageCapacity);
    setDailyPrice(car.dailyPrice ? String(car.dailyPrice) : '');
    setCurrencyCode(car.currencyCode ?? 'EGP');
    setStatus(car.status);
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: async (): Promise<void> => {
      const payload = {
        slug: editing?.slug ?? `${make}-${model}-${year}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        make: make.trim(),
        model: model.trim(),
        year,
        transmission,
        passengerCapacity,
        luggageCapacity,
        fuelTypeEn: 'Petrol',
        fuelTypeAr: 'بنزين',
        dailyPrice: dailyPrice ? Number(dailyPrice) : null,
        currencyCode: dailyPrice ? currencyCode : null,
        status,
      };
      if (editing) {
        await api.updateCar(editing.id, payload);
        return;
      }
      await api.createCar(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin-cars'] });
      setModalOpen(false);
      pushToast(editing ? 'Vehicle updated.' : 'Vehicle added.', 'success');
    },
    onError: () => pushToast('Failed to save vehicle record.', 'error'),
  });

  const archiveMutation = useMutation({
    mutationFn: (id: string) => api.archiveCar(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin-cars'] });
      setArchiveTarget(null);
      pushToast('Vehicle archived.', 'success');
    },
    onError: () => pushToast('Unable to archive vehicle.', 'error'),
  });

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    saveMutation.mutate();
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Car Rental Fleet' }]} />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Car Rental Fleet Management</h1>
            <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC]">
              Manage vehicle specifications, transmission, passenger capacity, and daily pricing.
            </p>
          </div>
          {hasPermission('cars.manage') && (
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#10243A] dark:bg-[#D9C8A7] px-4 py-2 text-xs font-semibold text-white dark:text-[#10243A]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Vehicle</span>
            </button>
          )}
        </div>

        <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] overflow-x-auto">
          {isLoading ? (
            <div className="p-8 text-sm text-[#5A636C] dark:text-[#B5C0CC]">Loading fleet...</div>
          ) : cars.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#5A636C] dark:text-[#B5C0CC]">
              No vehicles published yet. Click &ldquo;Add Vehicle&rdquo; when fleet units are ready.
            </div>
          ) : (
            <table className="w-full text-start text-sm">
              <thead className="border-b border-[#10243A]/10 dark:border-white/10 text-xs text-[#5A636C] dark:text-[#B5C0CC]">
                <tr>
                  <th className="px-4 py-3 text-start font-semibold">Vehicle</th>
                  <th className="px-4 py-3 text-start font-semibold">Specs</th>
                  <th className="px-4 py-3 text-start font-semibold">Daily Rate</th>
                  <th className="px-4 py-3 text-start font-semibold">Status</th>
                  <th className="px-4 py-3 text-end font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#10243A]/10 dark:divide-white/10">
                {cars.map((car) => (
                  <tr key={car.id} className="hover:bg-[#10243A]/5 dark:hover:bg-white/5">
                    <td className="px-4 py-3 font-semibold tabular-nums">
                      {car.make} {car.model} ({car.year})
                    </td>
                    <td className="px-4 py-3 text-xs text-[#5A636C] dark:text-[#B5C0CC] tabular-nums">
                      {car.transmission} · {car.passengerCapacity} seats · {car.luggageCapacity} bags
                    </td>
                    <td className="px-4 py-3 text-xs tabular-nums">
                      {car.dailyPrice ? `${car.dailyPrice} ${car.currencyCode ?? 'EGP'}/day` : 'Upon request'}
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={car.status} /></td>
                    <td className="px-4 py-3 text-end space-x-2">
                      {hasPermission('cars.manage') && (
                        <>
                          <button type="button" onClick={() => openEdit(car)} className="inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs">
                            <Pencil className="h-3 w-3" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button type="button" onClick={() => setArchiveTarget(car)} className="inline-flex items-center gap-1 rounded border border-red-500/25 px-2.5 py-1 text-xs text-red-600 dark:text-red-400">
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                            <span>Archive</span>
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modalOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <form onSubmit={handleSubmit} className="w-full max-w-lg rounded-xl border border-[#10243A]/15 dark:border-white/15 bg-white dark:bg-[#10243A] p-6 space-y-4 shadow-2xl">
            <h2 className="text-lg font-bold">{editing ? 'Edit Vehicle' : 'Add Fleet Vehicle'}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium mb-1">Make</label>
                <input required value={make} onChange={(e) => setMake(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Model</label>
                <input required value={model} onChange={(e) => setModel(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Model Year</label>
                <input type="number" min={2018} max={2028} value={year} onChange={(e) => setYear(Number(e.target.value) || 2026)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Transmission</label>
                <select value={transmission} onChange={(e) => {
                  const value = Object.values(TransmissionType).find((option) => option === (e.target.value as TransmissionType));
                  if (value) setTransmission(value);
                }} className="w-full rounded-lg border px-3 py-2 text-sm bg-white dark:bg-[#0B1827]">
                  <option value={TransmissionType.Automatic}>Automatic</option>
                  <option value={TransmissionType.Manual}>Manual</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Passengers</label>
                <input type="number" min={1} max={50} value={passengerCapacity} onChange={(e) => setPassengerCapacity(Number(e.target.value) || 4)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Daily Rate (optional)</label>
                <input type="number" min={0} value={dailyPrice} onChange={(e) => setDailyPrice(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Publication Status</label>
              <select value={status} onChange={(e) => {
                  const value = Object.values(PublicationStatus).find((option) => option === (e.target.value as PublicationStatus));
                  if (value) setStatus(value);
                }} className="w-full rounded-lg border px-3 py-2 text-sm bg-white dark:bg-[#0B1827]">
                {Object.values(PublicationStatus).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border px-4 py-2 text-xs font-medium">Cancel</button>
              <button type="submit" disabled={saveMutation.isPending} className="rounded-lg bg-[#10243A] dark:bg-[#D9C8A7] px-4 py-2 text-xs font-semibold text-white dark:text-[#10243A]">
                {saveMutation.isPending ? 'Saving...' : 'Save Vehicle'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        title="Archive Vehicle?"
        description={`Remove ${archiveTarget?.make ?? ''} ${archiveTarget?.model ?? ''} from active fleet listings?`}
        confirmLabel="Archive"
        destructive
        onCancel={() => setArchiveTarget(null)}
        onConfirm={() => {
          if (archiveTarget) archiveMutation.mutate(archiveTarget.id);
        }}
      />
    </DashboardShell>
  );
}
