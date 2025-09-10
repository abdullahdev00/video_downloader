interface SmoothScrollLinkProps {
  href: string;
  className?: string;
  children: React.ReactNode;
  'data-testid'?: string;
}

export function SmoothScrollLink({ href, className, children, 'data-testid': testId }: SmoothScrollLinkProps) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const targetId = href.replace('#', '');
    const targetElement = document.getElementById(targetId);
    
    if (targetElement) {
      const headerOffset = 80; // Account for sticky header
      const elementPosition = targetElement.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  return (
    <a
      href={href}
      className={className}
      onClick={handleClick}
      data-testid={testId}
    >
      {children}
    </a>
  );
}