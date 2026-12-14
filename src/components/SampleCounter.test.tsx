import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { messages } from '../messages';
import { SampleCounter } from './SampleCounter';

describe('SampleCounter', () => {
  it('入力した文字数を表示する', () => {
    render(<SampleCounter />);
    expect(screen.getByText(messages.sample.count(0))).toBeTruthy();
    fireEvent.change(screen.getByLabelText(messages.sample.label), {
      target: { value: 'こんにちは' },
    });
    expect(screen.getByText(messages.sample.count(5))).toBeTruthy();
  });
});
