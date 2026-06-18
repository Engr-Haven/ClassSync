export default function Footer() {
  return (
    <footer style={{
      borderTop: '1px solid var(--color-border)',
      padding: '1.5rem',
      textAlign: 'center',
      color: 'var(--color-text-faint)',
      fontSize: '0.8rem',
    }}>
      <p>
        ClassSync &copy; {new Date().getFullYear()} &mdash; Built for students who never miss a class.
      </p>
    </footer>
  );
}
