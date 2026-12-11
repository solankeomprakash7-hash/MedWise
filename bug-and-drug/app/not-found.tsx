import { ButtonLink, Container, Kicker } from '@/components/ui';

export default function NotFound() {
  return (
    <Container narrow className="py-20 text-center">
      <Kicker>404</Kicker>
      <h1 className="mt-3 text-4xl">No growth on this page</h1>
      <p className="mt-3 text-ink-soft">The page you were looking for does not exist.</p>
      <ButtonLink href="/" className="mt-8">Back to home</ButtonLink>
    </Container>
  );
}
