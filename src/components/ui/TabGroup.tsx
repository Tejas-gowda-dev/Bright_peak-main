import type { MouseEvent } from 'react';
import { cn } from '../../lib/utils';
import { isPlainClick } from '../../utils/links';

export interface TabItem<T extends string = string> {
  value: T;
  label: string;
  /** Makes the item a real link. Give every item one, or none */
  href?: string;
}

interface TabGroupProps<T extends string = string> {
  items: ReadonlyArray<TabItem<T>>;
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  /** Two even columns on phones, for long labels */
  columnsOnPhone?: boolean;
}

/** Tabs that wrap onto new rows, so every label is fully visible at any screen width */
export function TabGroup<T extends string = string>({
  items,
  value,
  onChange,
  ariaLabel,
  columnsOnPhone = false,
}: TabGroupProps<T>) {
  const isNavigation = items.some((item) => item.href);
  const Container = isNavigation ? 'nav' : 'div';

  return (
    <Container
      role={isNavigation ? undefined : 'group'}
      aria-label={ariaLabel}
      className={cn('gap-2', columnsOnPhone ? 'grid grid-cols-2 sm:flex sm:flex-wrap' : 'flex flex-wrap')}
    >
      {items.map((item) => {
        const selected = item.value === value;
        const className = cn(
          'inline-flex min-h-11 min-w-0 items-center rounded-xl px-3.5 py-2 text-left text-sm font-semibold leading-snug transition-colors cursor-pointer',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00B8A9]',
          selected ? 'bg-[#081A33] text-white' : 'bg-white text-[#081A33] hover:bg-[#DCE7F0]'
        );
        return item.href ? (
          <a
            key={item.value}
            href={item.href}
            aria-current={selected ? 'page' : undefined}
            className={className}
            onClick={(event: MouseEvent) => {
              if (!isPlainClick(event)) return;
              event.preventDefault();
              onChange(item.value);
            }}
          >
            {item.label}
          </a>
        ) : (
          <button
            key={item.value}
            type="button"
            aria-pressed={selected}
            className={className}
            onClick={() => onChange(item.value)}
          >
            {item.label}
          </button>
        );
      })}
    </Container>
  );
}
