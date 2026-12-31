import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import TamaHatch from '@/components/tama/TamaHatch';

function openNameStep() {
  const onDone = vi.fn();
  const view = render(<TamaHatch onDone={onDone} />);
  fireEvent.click(view.getByRole('button'));
  const input = view.getByRole('textbox');
  fireEvent.change(input, { target: { value: '小明' } });
  return { onDone, input };
}

describe('TamaHatch name input', () => {
  it('does not submit on the Enter that confirms an IME candidate', () => {
    const { onDone, input } = openNameStep();
    fireEvent.keyDown(input, { key: 'Enter', keyCode: 229, isComposing: true });
    fireEvent.keyDown(input, { key: 'Enter', keyCode: 229, isComposing: false });
    expect(onDone).not.toHaveBeenCalled();
  });

  it('submits on a normal Enter', () => {
    const { onDone, input } = openNameStep();
    fireEvent.keyDown(input, { key: 'Enter', keyCode: 13 });
    expect(onDone).toHaveBeenCalledWith('小明');
  });
});
