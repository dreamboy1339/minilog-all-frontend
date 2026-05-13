import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { taskApi } from '@/api/task';
import { deviceApi } from '@/api/device';
import type { TaskRequest, TaskResponse, TaskStatus } from '@/types';

const STATUSES: TaskStatus[] = ['STARTED', 'IN_PROGRESS', 'COMPLETED'];

export function TasksPage() {
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<TaskResponse | null>(null);
  const [showForm, setShowForm] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['tasks', 'with-device', page],
    queryFn: () => taskApi.listWithDevice({ page, size: 10 }),
  });

  const remove = useMutation({
    mutationFn: (id: number) => taskApi.remove(id),
    onSuccess: () => {
      toast.success('삭제 완료');
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
    onError: () => toast.error('삭제 실패'),
  });

  return (
    <div>
      <div className="page-header">
        <h1>태스크</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditing(null);
            setShowForm((v) => !v);
          }}
        >
          {showForm ? '취소' : '+ 태스크 추가'}
        </button>
      </div>

      {(showForm || editing) && (
        <TaskForm
          initial={
            editing
              ? {
                  id: editing.id,
                  deviceId: editing.deviceId,
                  name: editing.name,
                  description: editing.description,
                  status: editing.status,
                }
              : undefined
          }
          onClose={() => {
            setShowForm(false);
            setEditing(null);
          }}
        />
      )}

      {isLoading && <div className="empty">불러오는 중...</div>}

      {data?.content.map((t) => (
        <div key={t.id} className="card">
          <div className="card-row">
            <div>
              <strong>{t.name}</strong>
              <span className={`tag tag-status ${t.status.toLowerCase()}`} style={{ marginLeft: 8 }}>
                {t.status}
              </span>
              <div className="muted">
                디바이스: {t.device.name} ({t.device.type})
              </div>
              {t.description && <p style={{ marginTop: 8 }}>{t.description}</p>}
            </div>
            <div className="actions">
              <button
                className="btn btn-ghost btn-sm"
                onClick={async () => {
                  const full = await taskApi.get(t.id);
                  setEditing(full);
                }}
              >
                수정
              </button>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => {
                  if (confirm('삭제하시겠습니까?')) remove.mutate(t.id);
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

      {data && data.content.length === 0 && <div className="empty">등록된 태스크가 없습니다.</div>}
    </div>
  );
}

interface TaskFormInitial {
  id: number;
  deviceId: number;
  name: string;
  description?: string;
  status: TaskStatus;
}

function TaskForm({
  initial,
  onClose,
}: {
  initial?: TaskFormInitial;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const devicesQ = useQuery({
    queryKey: ['devices', 'all'],
    queryFn: () => deviceApi.list({ page: 0, size: 100 }),
  });
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm<TaskRequest>({
    defaultValues: initial
      ? {
          deviceId: initial.deviceId,
          name: initial.name,
          description: initial.description,
          status: initial.status,
        }
      : { status: 'STARTED' },
  });

  const mutation = useMutation({
    mutationFn: (values: TaskRequest) =>
      initial
        ? taskApi.update(initial.id, { ...values, deviceId: Number(values.deviceId) })
        : taskApi.create({ ...values, deviceId: Number(values.deviceId) }),
    onSuccess: () => {
      toast.success(initial ? '수정 완료' : '추가 완료');
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      onClose();
    },
    onError: () => toast.error('실패'),
  });

  return (
    <form className="card form" onSubmit={handleSubmit((v) => mutation.mutate(v))} style={{ maxWidth: '100%' }}>
      <h3 style={{ margin: 0 }}>{initial ? `태스크 #${initial.id} 수정` : '태스크 추가'}</h3>
      <div className="form-field">
        <label>디바이스</label>
        <select {...register('deviceId', { required: '디바이스 필수', valueAsNumber: true })}>
          <option value="">선택...</option>
          {devicesQ.data?.content.map((d) => (
            <option key={d.id} value={d.id}>
              [{d.id}] {d.name} ({d.type})
            </option>
          ))}
        </select>
        {errors.deviceId && <span className="error">{errors.deviceId.message}</span>}
      </div>
      <div className="form-field">
        <label>이름</label>
        <input {...register('name', { required: '이름 필수' })} />
        {errors.name && <span className="error">{errors.name.message}</span>}
      </div>
      <div className="form-field">
        <label>설명</label>
        <textarea {...register('description')} />
      </div>
      <div className="form-field">
        <label>상태</label>
        <select {...register('status')}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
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
