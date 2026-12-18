import { redirect } from 'next/navigation';

/* /bug-and-drug/login: the same sign-in page as /account. */
export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  redirect(next?.startsWith('/') ? `/account?next=${encodeURIComponent(next)}` : '/account');
}
