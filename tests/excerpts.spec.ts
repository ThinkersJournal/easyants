import { test, expect } from '@playwright/test';
import { addCommands } from '../tools/check-excerpts.mjs';

test('addCommands: one argument list per `cargo add`, without the leading cargo', () => {
  expect(addCommands('cargo add demo')).toEqual([['add', 'demo']]);
  expect(addCommands('cargo add demo tokio --features demo/backend,tokio/rt')).toEqual([['add', 'demo', 'tokio', '--features', 'demo/backend,tokio/rt']]);
});

test('addCommands: a chain keeps its order, and extra whitespace is not an argument', () => {
  expect(addCommands('  cargo  add  demo&&cargo add --dev serde_json  ')).toEqual([['add', 'demo'], ['add', '--dev', 'serde_json']]);
});

test('addCommands: anything that is not a chain of `cargo add` is refused, naming the snippet', () => {
  for (const bad of ['npm add demo', 'cargo install demo', 'cargo add demo && rm -rf x', '']) {
    expect(() => addCommands(bad), bad).toThrow(`install_snippet is not a chain of \`cargo add\`: ${bad}`);
  }
});
