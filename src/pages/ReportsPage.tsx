import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { reportApi } from '@/api/report';
import { taskApi } from '@/api/task';
import type { TaskReportRequest } from '@/types';

export function ReportsPage() {
  const [showForm, setShowForm] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['reports'],
    queryFn: reportApi.list,
  });

  return (
    <div>
      <div className="page-header">
        <h1>리포트</h1>
        <button className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? '취소' : '+ 리포트 작성'}
        </button>
      </div>

      {showForm && (
        <CreateReportForm
          onClose={() => {
            setShowForm(false);
            queryClient.invalidateQueries({ queryKey: ['reports'] });
          }}
        />
      )}

      {isLoading && <div className="empty">불러오는 중...</div>}

      {data && data.length > 0
        ? data.map((r) => (
            <div key={r.id} className="card">
              <div className="card-row">
                <div>
                  <Link to={`/reports/${r.id}`}>
                    <strong>리포트 #{r.id}</strong>
                  </Link>
                  <span className={`tag tag-status ${r.status.toLowerCase()}`} style={{ marginLeft: 8 }}>
                    {r.status}
                  </span>
                  <div className="muted">
                    작성자: {r.authorName} · 태스크 #{r.taskId}
                  </div>
                </div>
                <span className="muted">{new Date(r.updatedAt).toLocaleString()}</span>
              </div>
            </div>
          ))
        : !isLoading && <div className="empty">리포트가 없습니다.</div>}
    </div>
  );
}

function CreateReportForm({ onClose }: { onClose: () => void }) {
  const tasksQ = useQuery({
    queryKey: ['tasks', 'all'],
    queryFn: () => taskApi.list({ page: 0, size: 100 }),
  });
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm<TaskReportRequest>();

  const create = useMutation({
    mutationFn: (values: TaskReportRequest) =>
      reportApi.create({ ...values, taskId: Number(values.taskId) }),
    onSuccess: () => {
      toast.success('리포트 작성 완료');
      onClose();
    },
    onError: () => toast.error('작성 실패'),
  });

  return (
    <form className="card form" style={{ maxWidth: '100%' }} onSubmit={handleSubmit((v) => create.mutate(v))}>
      <h3 style={{ margin: 0 }}>리포트 작성</h3>
      <div className="form-field">
        <label>태스크</label>
        <select {...register('taskId', { required: '태스크 필수', valueAsNumber: true })}>
          <option value="">선택...</option>
          {tasksQ.data?.content.map((t) => (
            <option key={t.id} value={t.id}>
              [{t.id}] {t.name}
            </option>
          ))}
        </select>
        {errors.taskId && <span className="error">{errors.taskId.message}</span>}
      </div>
      <div className="form-field">
        <label>내용</label>
        <textarea {...register('content')} />
      </div>
      <div className="actions">
        <button className="btn btn-primary" disabled={isSubmitting}>
          작성
        </button>
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          취소
        </button>
      </div>
    </form>
  );
}
