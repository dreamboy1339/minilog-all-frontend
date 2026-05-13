import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { userApi } from '@/api/user';
import type { UserRequest } from '@/types';

export function SignupPage() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UserRequest>();

  const onSubmit = handleSubmit(async (values) => {
    try {
      await userApi.create(values);
      toast.success('회원가입 완료. 로그인해주세요.');
      navigate('/login');
    } catch (e: any) {
      toast.error(e?.response?.data?.message || '회원가입 실패');
    }
  });

  return (
    <div>
      <div className="page-header">
        <h1>회원가입</h1>
      </div>
      <form className="form" onSubmit={onSubmit}>
        <div className="form-field">
          <label>사용자명</label>
          <input {...register('username', { required: '사용자명 필수' })} />
          {errors.username && <span className="error">{errors.username.message}</span>}
        </div>
        <div className="form-field">
          <label>비밀번호</label>
          <input
            type="password"
            {...register('password', { required: '비밀번호 필수', minLength: { value: 4, message: '최소 4자' } })}
          />
          {errors.password && <span className="error">{errors.password.message}</span>}
        </div>
        <button className="btn btn-primary" disabled={isSubmitting}>
          가입하기
        </button>
        <p className="muted">
          이미 계정이 있나요? <Link to="/login">로그인</Link>
        </p>
      </form>
    </div>
  );
}
