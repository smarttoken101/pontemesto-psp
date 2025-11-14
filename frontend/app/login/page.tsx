import { Suspense } from 'react';
import LoginForm from './LoginForm';

export default function LoginPage({
  searchParams,
}: {
  searchParams?: { register?: string };
}) {
  return (
    <Suspense fallback={<div className="login-container">Loading...</div>}>
      <LoginForm searchParams={searchParams} />
    </Suspense>
  );
}
