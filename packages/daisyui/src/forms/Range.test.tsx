import { describe, it, expect, vi } from 'vitest';
import { registerModelModifier, render, signal } from 'sigx';
import { Range } from './Range';

function drag(el: HTMLElement, value: string) {
    const input = el.querySelector('input')!;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
}

describe('Range model', () => {
    it('writes a number, the same one change reports', () => {
        const volume = signal(50);
        const changes: number[] = [];
        const el = document.createElement('div');
        render(<Range model={() => volume.value} onChange={(v: number) => changes.push(v)} />, el);
        expect(el.querySelector('input')!.value).toBe('50');

        drag(el, '70');
        expect(volume.value).toBe(70);
        drag(el, '0');
        expect(volume.value).toBe(0);
        expect(changes).toEqual([70, 0]);
    });

    it('keeps negative and decimal steps', () => {
        const volume = signal(1);
        const changes: number[] = [];
        const el = document.createElement('div');
        render(<Range model={() => volume.value} min={-2} max={2} step={0.25} onChange={(v: number) => changes.push(v)} />, el);
        for (const value of [1.25, -0.5, -2]) {
            drag(el, String(value));
            expect(volume.value).toBe(value);
        }
        expect(changes).toEqual([1.25, -0.5, -2]);
    });

    it('gives onUpdate:modelValue the number too', () => {
        const volume = signal(50);
        const onUpdate = vi.fn();
        const el = document.createElement('div');
        render(<Range model={() => volume.value} {...{ 'onUpdate:modelValue': onUpdate }} />, el);
        drag(el, '70');
        expect(volume.value).toBe(70);
        expect(onUpdate.mock.calls).toEqual([[70]]);
    });

    it("applies the caller's own modelModifiers, once, to the number", () => {
        registerModelModifier('addTen', { transform: v => v + 10 });
        const volume = signal(50);
        const el = document.createElement('div');
        render(<Range model={() => volume.value} {...{ modelModifiers: { addTen: true } }} />, el);
        drag(el, '70');
        expect(volume.value).toBe(80);
    });

    it('takes a string left behind by an older version', () => {
        const volume = signal<{ v: number }>({ v: '70' as unknown as number });
        const el = document.createElement('div');
        render(<Range model={() => volume.v} />, el);
        expect(el.querySelector('input')!.value).toBe('70');
        drag(el, '30');
        expect(volume.v).toBe(30);
    });

    it('follows the parent', async () => {
        const volume = signal(50);
        const el = document.createElement('div');
        render(<Range model={() => volume.value} />, el);
        volume.value = 20;
        await Promise.resolve();
        expect(el.querySelector('input')!.value).toBe('20');
    });

    it('renders and emits change without a model', () => {
        const changes: number[] = [];
        const el = document.createElement('div');
        render(<Range onChange={(v: number) => changes.push(v)} />, el);
        drag(el, '30');
        expect(changes).toEqual([30]);
    });
});
