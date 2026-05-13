import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { feedApi } from '@/api/feed';
import { useAuthStore } from '@/stores/authStore';

export function FeedPage() {
  const user = useAuthStore((s) => s.user);
  const userId = user?.id;

  const { data, isLoading, error } = useQuery({
    queryKey: ['feed', userId],
    queryFn: () => feedApi.list(userId!),
    enabled: !!userId,
  });

  if (!userId) return <div className="empty">로그인이 필요합니다.</div>;
  if (isLoading) return <div className="empty">불러오는 중...</div>;
  if (error) return <div className="empty">피드를 불러올 수 없습니다.</div>;

  return (
    <div>
      <div className="page-header">
        <h1>피드</h1>
        <Link to="/articles/new" className="btn btn-primary">
          글 작성
        </Link>
      </div>
      {data && data.length > 0 ? (
        data.map((a) => (
          <article key={a.articleId} className="card">
            <div className="card-row">
              <Link to={`/articles/${a.articleId}`}>
                <strong>{a.authorName}</strong>
              </Link>
              <span className="muted">{new Date(a.createdAt).toLocaleString()}</span>
            </div>
            <p style={{ whiteSpace: 'pre-wrap', marginTop: 8 }}>{a.content}</p>
          </article>
        ))
      ) : (
        <div className="empty">팔로우 중인 사용자의 글이 없습니다.</div>
      )}
    </div>
  );
}
