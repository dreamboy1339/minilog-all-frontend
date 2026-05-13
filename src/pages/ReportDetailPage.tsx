import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { reportApi } from '@/api/report';
import { roleApi } from '@/api/role';
import { useAuthStore } from '@/stores/authStore';
import type { ReportStatus } from '@/types';

function useTransition(id: number, label: string, fn: () => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      toast.success(`${label} 완료`);
      queryClient.invalidateQueries({ queryKey: ['report', id] });
    },
    onError: () => toast.error(`${label} 실패`),
  });
}

export function ReportDetailPage() {
  const { reportId } = useParams();
  const id = Number(reportId);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const me = useAuthStore((s) => s.user);

  const { data, isLoading, error } = useQuery({
    queryKey: ['report', id],
    queryFn: () => reportApi.get(id),
    enabled: !!id,
  });

  const reviewers = useQuery({ queryKey: ['reviewers'], queryFn: roleApi.getReviewers });
  const approvers = useQuery({ queryKey: ['approvers'], queryFn: roleApi.getApprovers });

  const [content, setContent] = useState('');
  const [reviewerId, setReviewerId] = useState<number | ''>('');
  const [approverId, setApproverId] = useState<number | ''>('');

  useEffect(() => {
    if (data) {
      setContent(data.content ?? '');
      setReviewerId(data.reviewerId ?? '');
      setApproverId(data.approverId ?? '');
    }
  }, [data]);

  const updateContent = useMutation({
    mutationFn: () => reportApi.update(id, { content }),
    onSuccess: () => {
      toast.success('수정 완료');
      queryClient.invalidateQueries({ queryKey: ['report', id] });
    },
    onError: () => toast.error('수정 실패'),
  });

  const remove = useMutation({
    mutationFn: () => reportApi.remove(id),
    onSuccess: () => {
      toast.success('삭제 완료');
      navigate('/reports');
    },
    onError: () => toast.error('삭제 실패'),
  });

  const submit = useTransition(id, '제출', () =>
    reportApi.submit(id, { reviewerId: Number(reviewerId), approverId: Number(approverId) }),
  );
  const cancel = useTransition(id, '취소', () => reportApi.cancel(id));
  const startReview = useTransition(id, '리뷰 시작', () => reportApi.startReview(id));
  const rejectReview = useTransition(id, '리뷰 반려', () => reportApi.rejectReview(id));
  const completeReview = useTransition(id, '리뷰 완료', () => reportApi.completeReview(id));
  const rejectApproval = useTransition(id, '승인 반려', () => reportApi.rejectApproval(id));
  const approve = useTransition(id, '승인', () => reportApi.approve(id));

  if (isLoading) return <div className="empty">불러오는 중...</div>;
  if (error || !data) return <div className="empty">리포트를 찾을 수 없습니다.</div>;

  const isAuthor = me?.id === data.authorId;
  const isReviewer = me?.id === data.reviewerId;
  const isApprover = me?.id === data.approverId;
  const status: ReportStatus = data.status;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>리포트 #{data.id}</h1>
          <div className="actions" style={{ marginTop: 4 }}>
            <span className={`tag tag-status ${status.toLowerCase()}`}>{status}</span>
            <span className="muted">태스크 #{data.taskId}</span>
          </div>
        </div>
        {isAuthor && status === 'DRAFT' && (
          <button
            className="btn btn-danger"
            onClick={() => {
              if (confirm('삭제하시겠습니까?')) remove.mutate();
            }}
          >
            삭제
          </button>
        )}
      </div>

      <div className="card">
        <div>
          <strong>작성자</strong>: {data.authorName} (#{data.authorId})
        </div>
        <div>
          <strong>리뷰어</strong>: {data.reviewerName ? `${data.reviewerName} (#${data.reviewerId})` : '-'}
        </div>
        <div>
          <strong>승인자</strong>: {data.approverName ? `${data.approverName} (#${data.approverId})` : '-'}
        </div>
        <div className="muted">갱신: {new Date(data.updatedAt).toLocaleString()}</div>
      </div>

      <div className="card">
        <h3>내용</h3>
        {isAuthor && status === 'DRAFT' ? (
          <>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              style={{ width: '100%', minHeight: 160, padding: 8 }}
            />
            <div className="actions" style={{ marginTop: 8 }}>
              <button className="btn btn-primary btn-sm" onClick={() => updateContent.mutate()}>
                내용 저장
              </button>
            </div>
          </>
        ) : (
          <p style={{ whiteSpace: 'pre-wrap' }}>{data.content || <span className="muted">(없음)</span>}</p>
        )}
      </div>

      {isAuthor && status === 'DRAFT' && (
        <div className="card">
          <h3>제출 (리뷰어/승인자 지정)</h3>
          <div className="form-field">
            <label>리뷰어</label>
            <select
              value={reviewerId}
              onChange={(e) => setReviewerId(e.target.value ? Number(e.target.value) : '')}
            >
              <option value="">선택...</option>
              {reviewers.data?.map((u) => (
                <option key={u.id} value={u.id}>
                  @{u.username} (#{u.id})
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label>승인자</label>
            <select
              value={approverId}
              onChange={(e) => setApproverId(e.target.value ? Number(e.target.value) : '')}
            >
              <option value="">선택...</option>
              {approvers.data?.map((u) => (
                <option key={u.id} value={u.id}>
                  @{u.username} (#{u.id})
                </option>
              ))}
            </select>
          </div>
          <button
            className="btn btn-primary"
            disabled={!reviewerId || !approverId}
            onClick={() => submit.mutate()}
          >
            제출
          </button>
        </div>
      )}

      <div className="card">
        <h3>상태 액션</h3>
        <div className="actions">
          {isAuthor && status === 'SUBMITTED' && (
            <button className="btn btn-ghost" onClick={() => cancel.mutate()}>
              제출 취소
            </button>
          )}
          {isReviewer && status === 'SUBMITTED' && (
            <button className="btn btn-primary" onClick={() => startReview.mutate()}>
              리뷰 시작
            </button>
          )}
          {isReviewer && status === 'REVIEW' && (
            <>
              <button className="btn btn-primary" onClick={() => completeReview.mutate()}>
                리뷰 완료
              </button>
              <button className="btn btn-danger" onClick={() => rejectReview.mutate()}>
                리뷰 반려
              </button>
            </>
          )}
          {isApprover && status === 'APPROVAL' && (
            <>
              <button className="btn btn-primary" onClick={() => approve.mutate()}>
                승인
              </button>
              <button className="btn btn-danger" onClick={() => rejectApproval.mutate()}>
                승인 반려
              </button>
            </>
          )}
          {status === 'APPROVED' && <span className="muted">최종 승인되었습니다.</span>}
        </div>
      </div>
    </div>
  );
}
