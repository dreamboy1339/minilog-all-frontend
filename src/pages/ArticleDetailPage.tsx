import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { articleApi } from '@/api/article';
import { useAuthStore } from '@/stores/authStore';

export function ArticleDetailPage() {
  const { articleId } = useParams();
  const id = Number(articleId);
  const navigate = useNavigate();
  const me = useAuthStore((s) => s.user);

  const { data, isLoading, error } = useQuery({
    queryKey: ['article', id],
    queryFn: () => articleApi.get(id),
    enabled: !!id,
  });

  const remove = useMutation({
    mutationFn: () => articleApi.remove(id),
    onSuccess: () => {
      toast.success('삭제 완료');
      navigate('/feed');
    },
    onError: () => toast.error('삭제 실패'),
  });

  if (isLoading) return <div className="empty">불러오는 중...</div>;
  if (error || !data) return <div className="empty">글을 찾을 수 없습니다.</div>;

  const isAuthor = me?.id === data.authorId;

  return (
    <div>
      <div className="page-header">
        <h1>글 #{data.articleId}</h1>
        {isAuthor && (
          <div className="actions">
            <Link to={`/articles/${data.articleId}/edit`} className="btn btn-ghost">
              수정
            </Link>
            <button
              className="btn btn-danger"
              onClick={() => {
                if (confirm('정말 삭제하시겠습니까?')) remove.mutate();
              }}
            >
              삭제
            </button>
          </div>
        )}
      </div>
      <article className="card">
        <div className="card-row">
          <Link to={`/users/${data.authorId}`}>
            <strong>{data.authorName}</strong>
          </Link>
          <span className="muted">{new Date(data.createdAt).toLocaleString()}</span>
        </div>
        <p style={{ whiteSpace: 'pre-wrap', marginTop: 12 }}>{data.content}</p>
      </article>
    </div>
  );
}
