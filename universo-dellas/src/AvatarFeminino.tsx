import { useId } from 'react';
import { camadasDoAvatar, type Avatar } from './avatar';
import { cn } from './ui';

/** Avatar feminino em SVG (desenho em avatar.ts). É decorativo: o nome da mulher sempre aparece ao lado. */
export function AvatarFeminino({ avatar, className }: { avatar: Avatar; className?: string }) {
  // O id do React tem caracteres que não servem em url(#...)
  const id = `av${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true" focusable="false" className={cn('shrink-0 rounded-full', className)}>
      <defs>
        <linearGradient id={`${id}-fundo`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={avatar.fundo[0]} />
          <stop offset="1" stopColor={avatar.fundo[1]} />
        </linearGradient>
        <clipPath id={`${id}-recorte`}>
          <circle cx="40" cy="40" r="40" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-recorte)`}>
        <rect width="80" height="80" fill={`url(#${id}-fundo)`} />
        {camadasDoAvatar(avatar).map((c, i) => (
          <path key={i} d={c.d} fill={c.cor} />
        ))}
      </g>
    </svg>
  );
}
