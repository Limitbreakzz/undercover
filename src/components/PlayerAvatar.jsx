import { Bot, User } from 'lucide-react';

export function PlayerAvatar({ name, avatar, isBot = false, isAlive = true, size = 'md' }) {
  const sizeClass =
    size === 'lg' ? 'h-12 w-12' : size === 'sm' ? 'h-7 w-7' : 'h-9 w-9';
  const iconSize =
    size === 'lg' ? 'h-5 w-5' : size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';

  if (avatar && avatar.startsWith('data:image/')) {
    return (
      <img
        src={avatar}
        width={size === 'lg' ? 48 : size === 'sm' ? 28 : 36}
        height={size === 'lg' ? 48 : size === 'sm' ? 28 : 36}
        alt={`รูปโปรไฟล์ของ ${name}`}
        className={`${sizeClass} shrink-0 rounded-full object-cover ring-2 ring-[var(--border-card)] ${!isAlive ? 'grayscale opacity-60' : ''}`}
      />
    );
  }

  if (isBot) {
    return (
      <div
        aria-hidden="true"
        className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full border border-[var(--accent-primary)]/30 bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] ${!isAlive ? 'opacity-50' : ''}`}
      >
        <Bot className={iconSize} />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full border border-[var(--border-card)] bg-[var(--bg-table)] text-[var(--accent-primary)] ${!isAlive ? 'opacity-50' : ''}`}
    >
      <User className={iconSize} />
    </div>
  );
}
