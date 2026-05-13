import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { userApi } from '@/api/user';

export function UsersPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: userApi.list,
  });

  if (isLoading) return <div className="empty">불러오는 중...</div>;
  if (error) return <div className="empty">사용자 목록을 불러올 수 없습니다.</div>;

  return (
    <div>
      <div className="page-header">
        <h1>사용자</h1>
      </div>
      {data && data.length > 0 ? (
        data.map((u) => (
          <div key={u.id} className="card card-row">
            <Link to={`/users/${u.id}`}>@{u.username}</Link>
            <div className="actions">
              {u.roles?.map((r) => (
                <span key={r} className="tag">
                  {r.replace('ROLE_', '')}
                </span>
              ))}
            </div>
          </div>
        ))
      ) : (
        <div className="empty">사용자가 없습니다.</div>
      )}
    </div>
  );
}
