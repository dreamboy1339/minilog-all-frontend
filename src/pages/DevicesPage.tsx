import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { deviceApi } from '@/api/device';
import type { DeviceRequest, DeviceResponse } from '@/types';

export function DevicesPage() {
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<DeviceResponse | null>(null);
  const [showForm, setShowForm] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['devices', page],
    queryFn: () => deviceApi.list({ page, size: 10 }),
  });

  const remove = useMutation({
    mutationFn: (id: number) => deviceApi.remove(id),
    onSuccess: () => {
      toast.success('삭제 완료');
      queryClient.invalidateQueries({ queryKey: ['devices'] });
    },
    onError: () => toast.error('삭제 실패'),
  });

  return (
    <div>
      <div className="page-header">
        <h1>디바이스</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditing(null);
            setShowForm((v) => !v);
          }}
        >
          {showForm ? '취소' : '+ 디바이스 추가'}
        </button>
      </div>

      {(showForm || editing) && (
        <DeviceForm
          initial={editing ?? undefined}
          onClose={() => {
            setShowForm(false);
            setEditing(null);
          }}
        />
      )}

      {isLoading && <div className="empty">불러오는 중...</div>}

      {data?.content.map((d) => (
        <div key={d.id} className="card">
          <div className="card-row">
            <div>
              <strong>{d.name}</strong>
              <span className="tag" style={{ marginLeft: 8 }}>
                {d.type}
              </span>
              <div className="muted">ID: {d.id}</div>
            </div>
            <div className="actions">
              <button className="btn btn-ghost btn-sm" onClick={() => setEditing(d)}>
                수정
              </button>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => {
                  if (confirm('삭제하시겠습니까?')) remove.mutate(d.id);
                }}
              >
                삭제
              </button>
            </div>
          </div>
        </div>
      ))}

      {data && data.totalPages > 1 && (
        <div className="pagination">
          <button
            className="btn btn-ghost btn-sm"
            disabled={data.first}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            이전
          </button>
          <span className="muted">
            {data.number + 1} / {data.totalPages}
          </span>
          <button
            className="btn btn-ghost btn-sm"
            disabled={data.last}
            onClick={() => setPage((p) => p + 1)}
          >
            다음
          </button>
        </div>
      )}

      {data && data.content.length === 0 && <div className="empty">등록된 디바이스가 없습니다.</div>}
    </div>
  );
}

function DeviceForm({
  initial,
  onClose,
}: {
  initial?: DeviceResponse;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm<DeviceRequest>({
    defaultValues: initial ? { name: initial.name, type: initial.type } : {},
  });

  const mutation = useMutation({
    mutationFn: (values: DeviceRequest) =>
      initial ? deviceApi.update(initial.id, values) : deviceApi.create(values),
    onSuccess: () => {
      toast.success(initial ? '수정 완료' : '추가 완료');
      queryClient.invalidateQueries({ queryKey: ['devices'] });
      onClose();
    },
    onError: () => toast.error('실패'),
  });

  return (
    <form
      className="card form"
      onSubmit={handleSubmit((v) => mutation.mutate(v))}
      style={{ maxWidth: '100%' }}
    >
      <h3 style={{ margin: 0 }}>{initial ? `디바이스 #${initial.id} 수정` : '디바이스 추가'}</h3>
      <div className="form-field">
        <label>이름</label>
        <input {...register('name', { required: '이름 필수' })} />
        {errors.name && <span className="error">{errors.name.message}</span>}
      </div>
      <div className="form-field">
        <label>타입</label>
        <input {...register('type', { required: '타입 필수' })} />
        {errors.type && <span className="error">{errors.type.message}</span>}
      </div>
      <div className="actions">
        <button className="btn btn-primary" disabled={isSubmitting}>
          저장
        </button>
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          취소
        </button>
      </div>
    </form>
  );
}
