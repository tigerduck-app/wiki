import {useId, useRef, type PointerEvent, type ReactNode, type ToggleEvent} from 'react';
import {translate} from '@docusaurus/Translate';
import Check from '@site/src/icons/check.svg';
import X from '@site/src/icons/x.svg';

/** A symbol that says why: a mouse points at it, a finger or the keyboard presses it. */
function Reason({symbol, children}: {symbol: ReactNode; children: ReactNode}): ReactNode {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const reason = useRef<HTMLSpanElement>(null);

  /** Above the symbol, or below where there is no room, and never past the window's sides. */
  function place({newState}: ToggleEvent<HTMLElement>) {
    if (newState !== 'open' || !button.current || !reason.current) return;
    const at = button.current.getBoundingClientRect();
    const {offsetWidth: width, offsetHeight: height, style} = reason.current;
    const furthest = document.documentElement.clientWidth - width - 8;
    const left = Math.max(8, Math.min(at.left + (at.width - width) / 2, furthest));
    style.left = `${left + window.scrollX}px`;
    style.top = `${(at.top > height ? at.top - height : at.bottom) + window.scrollY}px`;
  }

  const point = (show: boolean) => (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || reason.current?.matches(':popover-open') === show) return;
    if (show) reason.current?.showPopover();
    else reason.current?.hidePopover();
  };

  return (
    <span onPointerEnter={point(true)} onPointerLeave={point(false)}>
      <button
        ref={button}
        type="button"
        className="mark-button"
        popoverTarget={id}
        onClick={(event) => {
          // The mouse has it open already: a click would close it.
          if ((event.nativeEvent as globalThis.PointerEvent).pointerType === 'mouse') event.preventDefault();
        }}>
        {symbol}
      </button>
      <span ref={reason} id={id} popover="auto" className="mark-reason" onToggle={place}>
        <span>{children}</span>
      </span>
    </span>
  );
}

const withReason = (symbol: ReactNode, reason: ReactNode) => (reason ? <Reason symbol={symbol}>{reason}</Reason> : symbol);

/** The answers in a table of what has what, as symbols. `<No>` and `<Partly>` can hold the reason. */
export const Yes = (): ReactNode => (
  <Check className="mark mark--yes" role="img" aria-label={translate({id: 'mark.yes', message: '有'})} />
);

export const Partly = ({children}: {children?: ReactNode}): ReactNode =>
  withReason(
    <svg
      className="mark mark--partly"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      role="img"
      aria-label={translate({id: 'mark.partly', message: '部分'})}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4a8 8 0 0 0 0 16z" fill="currentColor" stroke="none" />
    </svg>,
    children,
  );

export const No = ({children}: {children?: ReactNode}): ReactNode =>
  withReason(
    <X className="mark mark--no" role="img" aria-label={translate({id: 'mark.no', message: '沒有'})} />,
    children,
  );
