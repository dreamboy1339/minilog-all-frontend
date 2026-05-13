import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authApi } from '@/api/auth';
import { userApi } from '@/api/user';
import { decodeJwt, useAuthStore } from '@/stores/authStore';
import type { AuthenticationRequest } from '@/types';

export function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AuthenticationRequest>();

  const onSubmit = handleSubmit(async (values) => {
    try {
      const { jwt } = await authApi.login(values);
      const payload = decodeJwt(jwt);
      const userId = payload?.userId;
      let user;
      if (userId) {
        user = await userApi.get(userId);
      } else {
        const users = await userApi.list();
        user = users.find((u) => u.username === values.username);
      }
      if (!user) throw new Error('사용자 정보를 가져올 수 없습니다.');
      setAuth(jwt, user);
      toast.success('로그인 성공');
      navigate('/feed');
    } catch (e: any) {
      toast.error(e?.response?.data?.message || '로그인 실패');
    }
  });

  return (
    <div>
      <div className="page-header">
        <h1>로그인</h1>
      </div>
      <form className="form" onSubmit={onSubmit}>
        <div className="form-field">
          <label>사용자명</label>
          <input {...register('username', { required: '사용자명 필수' })} autoComplete="username" />
          {errors.username && <span className="error">{errors.username.message}</span>}
        </div>
        <div className="form-field">
          <label>비밀번호</label>
          <input
            type="password"
            {...register('password', { required: '비밀번호 필수' })}
            autoComplete="current-password"
          />
          {errors.password && <span className="error">{errors.password.message}</span>}
        </div>
        <button className="btn btn-primary" disabled={isSubmitting}>
          로그인
        </button>
        <p className="muted">
          계정이 없으신가요? <Link to="/signup">회원가입</Link>
        </p>
      </form>
    </div>
  );
}
