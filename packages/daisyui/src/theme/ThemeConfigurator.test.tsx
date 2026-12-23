import { afterEach, describe, it, expect, vi } from 'vitest';
import { render, signal } from 'sigx';
import { ThemeConfigurator } from './ThemeConfigurator';
import { DEFAULT_THEME_CONFIG, THEME_PRESETS, cloneThemeConfig, loadThemeConfig, type ThemeConfigData } from './theme-config';

function renderToDiv(jsx: any): HTMLElement {
    const container = document.createElement('div');
    render(jsx, container);
    return container;
}

// The built-in configurator UI renders a controls sidebar (w-72); the custom
// slot layout renders only the slot fill inside .theme-configurator. Core 0.15
// widened declared slot returns to JSXElement | JSXElement[] | null, so the
// custom-layout gate must recognize a single node — not just a non-empty
// array — while still falling through on genuinely empty fills.
describe('ThemeConfigurator default slot', () => {
    it('renders the built-in UI when no slot content is given', () => {
        const el = renderToDiv(<ThemeConfigurator />);
        expect(el.querySelector('.theme-configurator')).toBeTruthy();
        expect(el.querySelector('.w-72')).toBeTruthy();
    });

    it('renders the custom layout for a single-node default slot (core 0.15 non-array return)', () => {
        const el = renderToDiv(
            <ThemeConfigurator>
                <div class="custom-slot-content">hello</div>
            </ThemeConfigurator>
        );
        expect(el.querySelector('.custom-slot-content')).toBeTruthy();
        expect(el.querySelector('.w-72')).toBeNull();
    });

    it('renders the custom layout for an array default slot', () => {
        const el = renderToDiv(
            <ThemeConfigurator>
                <span class="first">a</span>
                <span class="second">b</span>
            </ThemeConfigurator>
        );
        expect(el.querySelector('.first')).toBeTruthy();
        expect(el.querySelector('.second')).toBeTruthy();
        expect(el.querySelector('.w-72')).toBeNull();
    });

    it('falls through to the built-in UI for an empty-array default slot', () => {
        const el = renderToDiv(<ThemeConfigurator>{[]}</ThemeConfigurator>);
        expect(el.querySelector('.w-72')).toBeTruthy();
    });

    it('treats numeric 0 as slot content, not as empty', () => {
        const el = renderToDiv(<ThemeConfigurator>{0}</ThemeConfigurator>);
        const root = el.querySelector('.theme-configurator')!;
        expect(root).toBeTruthy();
        expect(el.querySelector('.w-72')).toBeNull();
        expect(root.textContent).toContain('0');
    });
});

describe('ThemeConfigurator model', () => {
    afterEach(() => {
        document.body.innerHTML = '';
        localStorage.clear();
    });

    const RED = '#ff0000';
    const flush = () => new Promise<void>(resolve => setTimeout(resolve, 0));
    const fresh = (): ThemeConfigData => cloneThemeConfig(DEFAULT_THEME_CONFIG);

    function mount(jsx: any): HTMLElement {
        const el = renderToDiv(jsx);
        document.body.append(el);
        return el;
    }

    // What the sidebar shows, and the ways a user changes it.
    const shownName = (el: HTMLElement) => el.querySelector('.w-72 span.cursor-pointer')!.textContent;
    const schemeSelect = (el: HTMLElement) => el.querySelector<HTMLSelectElement>('.w-72 select')!;
    const presetSelect = (el: HTMLElement) => [...el.querySelectorAll<HTMLSelectElement>('.w-72 select')].pop()!;

    async function pick(select: HTMLSelectElement, value: string) {
        select.value = value;
        select.dispatchEvent(new Event('change', { bubbles: true }));
        await flush();
    }
    async function pickBase100(el: HTMLElement, hex: string) {
        const input = el.querySelector<HTMLInputElement>('.w-72 input[type=color]')!;
        input.value = hex;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        await flush();
    }
    async function clickButton(el: HTMLElement, text: string) {
        [...el.querySelectorAll('button')].find(b => b.textContent!.trim() === text)!.click();
        await flush();
    }
    async function importJson(el: HTMLElement, config: ThemeConfigData) {
        await clickButton(el, 'CSS');
        el.querySelector<HTMLTextAreaElement>('.theme-configurator-import')!.value = JSON.stringify(config);
        await clickButton(el, 'Import');
    }

    // Every way to hand over a config, and none. `read` is where edits land.
    const bindings: Record<string, () => { props: Record<string, any>; read?: () => ThemeConfigData }> = {
        '() => state.config': () => {
            const state = signal({ config: fresh() });
            return { props: { model: () => state.config }, read: () => state.config };
        },
        "[state, 'config']": () => {
            const state = signal({ config: fresh() });
            return { props: { model: [state, 'config'] }, read: () => state.config };
        },
        // Not a typed form, but an earlier doc comment showed it.
        'the config signal itself': () => {
            const config = signal(fresh());
            return { props: { model: config }, read: () => config };
        },
        'no model': () => ({ props: {} }),
    };

    for (const [name, bind] of Object.entries(bindings)) {
        it(`${name}: field, colour, preset and import edits land and emit change`, async () => {
            const { props, read } = bind();
            const changes: ThemeConfigData[] = [];
            const el = mount(<ThemeConfigurator {...props} onChange={(c: ThemeConfigData) => changes.push(c)} />);
            const current = () => {
                if (read) expect(cloneThemeConfig(read())).toEqual(changes[changes.length - 1]);
                return changes[changes.length - 1];
            };
            expect(shownName(el)).toBe('mytheme');

            await pick(schemeSelect(el), 'dark');
            expect(current().colorScheme).toBe('dark');

            await pickBase100(el, RED);
            const red = current().colors.base100;
            expect(red).not.toBe(DEFAULT_THEME_CONFIG.colors.base100);
            expect(current().colorScheme).toBe('dark');

            await pick(presetSelect(el), 'cupcake');
            expect(current()).toEqual(THEME_PRESETS.cupcake);
            expect(shownName(el)).toBe(THEME_PRESETS.cupcake.name);

            await importJson(el, { ...fresh(), name: 'imported' });
            expect(current().name).toBe('imported');
            expect(shownName(el)).toBe('imported');
            expect(changes).toHaveLength(4);
        });

        it(`${name}: editing after a preset leaves the shared preset alone`, async () => {
            const before = JSON.stringify(THEME_PRESETS);
            const el = mount(<ThemeConfigurator {...bind().props} />);
            await pick(presetSelect(el), 'dark');
            await pickBase100(el, RED);
            await pick(schemeSelect(el), 'light');
            expect(JSON.stringify(THEME_PRESETS)).toBe(before);
        });

        it(`${name}: persistKey saves every edit`, async () => {
            const el = mount(<ThemeConfigurator {...bind().props} persistKey="t" />);
            await pick(schemeSelect(el), 'dark');
            expect(loadThemeConfig('t')!.colorScheme).toBe('dark');
            await pickBase100(el, RED);
            expect(loadThemeConfig('t')!.colors.base100).not.toBe(DEFAULT_THEME_CONFIG.colors.base100);
            await pick(presetSelect(el), 'cupcake');
            expect(loadThemeConfig('t')).toEqual(THEME_PRESETS.cupcake);
        });
    }

    it('writes every edit through the model, so onUpdate:modelValue hears it', async () => {
        const state = signal({ config: fresh() });
        const onUpdate = vi.fn();
        const el = mount(<ThemeConfigurator model={() => state.config} {...{ 'onUpdate:modelValue': onUpdate }} />);
        await pick(schemeSelect(el), 'dark');
        await pickBase100(el, RED);
        await pick(presetSelect(el), 'cupcake');
        expect(onUpdate).toHaveBeenCalledTimes(3);
        expect(onUpdate.mock.calls[0][0].colorScheme).toBe('dark');
        expect(onUpdate.mock.calls[2][0]).toEqual(THEME_PRESETS.cupcake);
    });

    it('shows a change made by the parent, whole or in place', async () => {
        const state = signal({ config: fresh() });
        const el = mount(<ThemeConfigurator model={() => state.config} />);
        state.config = { ...fresh(), name: 'replaced' };
        await flush();
        expect(shownName(el)).toBe('replaced');
        state.config.name = 'in place';
        await flush();
        expect(shownName(el)).toBe('in place');
    });

    it('shows its own config while the model is empty, and the first edit fills the model', async () => {
        const state = signal<{ config?: ThemeConfigData }>({ config: undefined });
        const el = mount(<ThemeConfigurator model={() => state.config!} baseTheme="cupcake" />);
        expect(shownName(el)).toBe(THEME_PRESETS.cupcake.name);
        await pickBase100(el, RED);
        expect(state.config!.name).toBe(THEME_PRESETS.cupcake.name);
        expect(state.config!.colors.base100).not.toBe(THEME_PRESETS.cupcake.colors.base100);
    });
});
