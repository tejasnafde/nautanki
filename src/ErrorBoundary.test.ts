// Runs the boundary without a renderer: react-native is replaced by plain names and render() is called directly.
import type { ReactElement, ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';
import { setSink } from './events';
import { recordError } from './telemetry';

vi.mock('react-native', () => ({ Pressable: 'Pressable', ScrollView: 'ScrollView', Text: 'Text', Easing: { bezier: () => () => 0 } }));
vi.mock('./report', () => ({ openMail: vi.fn(async () => true) }));
vi.mock('./telemetry', () => ({ recordError: vi.fn() }));

/** All text in a tree of elements, in order. */
function texts(node: ReactNode): string[] {
  if (typeof node === 'string') return [node];
  if (Array.isArray(node)) return node.flatMap((n) => texts(n as ReactNode));
  if (node && typeof node === 'object' && 'props' in node) return texts((node as ReactElement<{ children?: ReactNode }>).props.children);
  return [];
}

function make() {
  const onHome = vi.fn();
  const b = new ErrorBoundary({ screen: () => 'fh-play', onHome, children: 'the game' });
  b.setState = ((s: object) => { b.state = { ...b.state, ...s }; }) as unknown as typeof b.setState;
  return { b, onHome };
}
const fail = (b: ErrorBoundary) => b.setState(ErrorBoundary.getDerivedStateFromError() as { failed: boolean });

describe('error boundary', () => {
  afterEach(() => setSink(null));

  it('shows the children until something fails, then its own screen', () => {
    const { b } = make();
    expect(texts(b.render())).toEqual(['the game']);
    fail(b);
    const shown = texts(b.render());
    for (const t of ['Something went wrong', 'Try again', 'Go home', 'Report a problem']) expect(shown).toContain(t);
    expect(shown).not.toContain('the game');
  });
  it('Try again shows the children again; Go home also leaves the screen', () => {
    const { b, onHome } = make();
    fail(b);
    b.retry();
    expect(texts(b.render())).toEqual(['the game']);
    expect(onHome).not.toHaveBeenCalled();
    fail(b);
    b.home();
    expect(onHome).toHaveBeenCalledOnce();
    expect(texts(b.render())).toEqual(['the game']);
  });
  it('records the error with the screen name', () => {
    const events: unknown[] = [];
    setSink((name, params) => { events.push([name, params]); });
    const { b } = make();
    const err = new Error('boom');
    b.componentDidCatch(err);
    expect(recordError).toHaveBeenCalledWith(err, 'fh-play');
    expect(events).toEqual([['error_shown', { screen: 'fh-play' }]]);
  });
});
