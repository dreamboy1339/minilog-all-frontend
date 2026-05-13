import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { articleApi } from '@/api/article';
import type { ArticleRequest } from '@/types';

export function ArticleEditorPage() {
  const { articleId } = useParams();
  const id = articleId ? Number(articleId) : undefined;
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ArticleRequest>();

  const existing = useQuery({
    queryKey: ['article', id],
    queryFn: () => articleApi.get(id!),
    enabled: !!id,
  });

  useEffect(() => {
    if (existing.data) reset({ content: existing.data.content });
  }, [existing.data, reset]);

  const create = useMutation({
    mutationFn: (values: ArticleRequest) => articleApi.create(values),
    onSuccess: (a) => {
      toast.success('작성 완료');
      navigate(`/articles/${a.articleId}`);
    },
    onError: () => toast.error('작성 실패'),
  });

  const update = useMutation({
    mutationFn: (values: ArticleRequest) => articleApi.update(id!, values),
    onSuccess: (a) => {
      toast.success('수정 완료');
      navigate(`/articles/${a.articleId}`);
    },
    onError: () => toast.error('수정 실패'),
  });

  const onSubmit = handleSubmit((values) => {
    if (id) update.mutate(values);
    else create.mutate(values);
  });

  return (
    <div>
      <div className="page-header">
        <h1>{id ? '글 수정' : '새 글 작성'}</h1>
      </div>
      <form className="form" onSubmit={onSubmit} style={{ maxWidth: 720 }}>
        <div className="form-field">
          <label>내용</label>
          <textarea {...register('content', { required: '내용 필수' })} />
          {errors.content && <span className="error">{errors.content.message}</span>}
        </div>
        <button className="btn btn-primary" disabled={isSubmitting}>
          {id ? '수정' : '작성'}
        </button>
      </form>
    </div>
  );
}
