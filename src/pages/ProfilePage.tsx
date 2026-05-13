import { useParams, Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { userApi } from '@/api/user';
import { articleApi } from '@/api/article';
import { followApi } from '@/api/follow';
import { useAuthStore } from '@/stores/authStore';

export function ProfilePage() {
  const { userId } = useParams();
  const id = Number(userId);
  const me = useAuthStore((s) => s.user);
  const jwt = useAuthStore((s) => s.jwt);
  const queryClient = useQueryClient();

  const userQ = useQuery({
    queryKey: ['user', id],
    queryFn: () => userApi.get(id),
    enabled: !!id,
  });

  const articlesQ = useQuery({
    queryKey: ['articles', 'author', id],
    queryFn: () => articleApi.listByAuthor(id),
    enabled: !!id,
  });

  const myFollowingsQ = useQuery({
    queryKey: ['followings', me?.id],
    queryFn: () => followApi.getFollowings(me!.id),
    enabled: !!me?.id,
  });

  const isFollowing = myFollowingsQ.data?.some((f) => f.followeeId === id) ?? false;

  const follow = useMutation({
    mutationFn: () => followApi.follow({ followeeId: id }),
    onSuccess: () => {
      toast.success('팔로우했습니다.');
      queryClient.invalidateQueries({ queryKey: ['followings', me?.id] });
    },
    onError: () => toast.error('팔로우 실패'),
  });

  const unfollow = useMutation({
    mutationFn: () => followApi.unfollow(id),
    onSuccess: () => {
      toast.success('언팔로우했습니다.');
      queryClient.invalidateQueries({ queryKey: ['followings', me?.id] });
    },
    onError: () => toast.error('언팔로우 실패'),
  });

  if (!id) return <div className="empty">잘못된 사용자입니다.</div>;
  if (userQ.isLoading) return <div className="empty">불러오는 중...</div>;
  if (userQ.error || !userQ.data) return <div className="empty">사용자를 찾을 수 없습니다.</div>;

  const user = userQ.data;
  const isMe = me?.id === user.id;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>@{user.username}</h1>
          <div className="actions" style={{ marginTop: 4 }}>
            {user.roles?.map((r) => (
              <span key={r} className="tag">
                {r.replace('ROLE_', '')}
              </span>
            ))}
          </div>
        </div>
        {jwt && !isMe && (
          <button
            className={isFollowing ? 'btn btn-ghost' : 'btn btn-primary'}
            onClick={() => (isFollowing ? unfollow.mutate() : follow.mutate())}
            disabled={follow.isPending || unfollow.isPending}
          >
            {isFollowing ? '언팔로우' : '팔로우'}
          </button>
        )}
      </div>

      <h3>작성한 글</h3>
      {articlesQ.isLoading ? (
        <div className="empty">불러오는 중...</div>
      ) : articlesQ.data && articlesQ.data.length > 0 ? (
        articlesQ.data.map((a) => (
          <article key={a.articleId} className="card">
            <div className="card-row">
              <Link to={`/articles/${a.articleId}`}>글 #{a.articleId}</Link>
              <span className="muted">{new Date(a.createdAt).toLocaleString()}</span>
            </div>
            <p style={{ whiteSpace: 'pre-wrap', marginTop: 8 }}>{a.content}</p>
          </article>
        ))
      ) : (
        <div className="empty">작성한 글이 없습니다.</div>
      )}
    </div>
  );
}
