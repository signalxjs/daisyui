import { describe, it, expect } from 'vitest';
import { component, render, signal } from 'sigx';
import { Input, type InputType } from './Input';
import { Textarea } from './Textarea';

function mount<T extends HTMLElement>(jsx: any): T {
    const container = document.createElement('div');
    render(jsx, container);
    return container.firstElementChild as T;
}

const types: Record<InputType, string> = {
    'text': 'abc', 'password': 'abc', 'email': 'a@b.se', 'number': '4', 'search': 'abc', 'url': 'https://sigx.dev', 'tel': '0701234567',
    'date': '2026-12-24', 'time': '15:00', 'datetime-local': '2026-12-24T15:00', 'month': '2026-12', 'week': '2026-W52',
};

describe('Input', () => {
    it.each(Object.entries(types) as [InputType, string][])('type %s binds its model', (type, value) => {
        const form = signal<{ value: string | number }>({ value });
        const input = mount<HTMLInputElement>(<Input type={type} model={() => form.value} />);
        expect(input.getAttribute('type')).toBe(type);
        expect(input.value).toBe(value);

        input.value = '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        expect(form.value).not.toBe(value);
    });

    it('is a text field by default', () => {
        expect(mount(<Input />).getAttribute('type')).toBe('text');
    });
});

describe('Textarea', () => {
    it('takes readOnly and maxLength', () => {
        const textarea = mount<HTMLTextAreaElement>(<Textarea readOnly maxLength={20} />);
        expect(textarea.readOnly).toBe(true);
        expect(textarea.maxLength).toBe(20);
    });

    it('is editable and without a limit when they are not given', () => {
        const textarea = mount<HTMLTextAreaElement>(<Textarea />);
        expect(textarea.readOnly).toBe(false);
        expect(textarea.hasAttribute('maxlength')).toBe(false);
    });

    it('follows readOnly when it changes', async () => {
        const state = signal({ locked: true });
        const container = document.createElement('div');
        const Page = component(() => () => <Textarea readOnly={state.locked} />);
        render(<Page />, container);
        const textarea = container.querySelector('textarea')!;
        expect(textarea.readOnly).toBe(true);
        state.locked = false;
        await Promise.resolve();
        expect(textarea.readOnly).toBe(false);
    });
});
