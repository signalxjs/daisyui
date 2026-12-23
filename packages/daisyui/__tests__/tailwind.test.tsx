import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { compile } from '@tailwindcss/node';
import { Scanner } from '@tailwindcss/oxide';
import { render } from 'sigx';
import {
    Avatar, Chat, Checkbox, Col, Flex, Hero, Input, Mask, Menu, Mockup, RadialProgress, Radio, Range, Row, Select, Text, Textarea, Toggle,
    type AvatarProps, type ChatBubbleColor, type CheckboxColor, type CodeLine, type InputColor, type InputSize,
    type MaskShape, type MenuSize, type RadialProgressColor, type RadioColor, type RadioSize, type RangeColor,
    type RangeSize, type ToggleColor, type ToggleSize
} from '../src';
import {
    resolveBackground, resolveBoxStyle, resolveGap, resolveRadius, resolveSize, resolveSpacing,
    sizeValues, spacingValues,
    type BackgroundColor, type GapObject, type RadiusValue, type SizePrefix, type SpacingObject
} from '../src/shared/styles';

/**
 * Tailwind generates a class only when it finds it written out in full in a
 * file it scans. An app scans the built package (`@source ".../@sigx/daisyui/dist"`),
 * so this builds the package, runs Tailwind over the result and nothing else,
 * and looks for the CSS rule of every class the props can give.
 */
const packageDir = resolve(import.meta.dirname, '..');
let css = '';

beforeAll(async () => {
    const outDir = mkdtempSync(join(tmpdir(), 'sigx-daisyui-tailwind-'));
    try {
        const vite = join(dirname(createRequire(import.meta.url).resolve('vite/package.json')), 'bin/vite.js');
        execFileSync(process.execPath, [vite, 'build', '--outDir', outDir, '--emptyOutDir', '--logLevel', 'error'], {
            cwd: packageDir,
            stdio: ['ignore', 'ignore', 'inherit'],
        });
        const compiler = await compile(`@import 'tailwindcss' source(none); @plugin 'daisyui';`, {
            base: packageDir,
            onDependency() {},
        });
        const scanner = new Scanner({ sources: [{ base: outDir, pattern: '**/*', negated: false }] });
        css = compiler.build(scanner.scan());
    } finally {
        rmSync(outDir, { recursive: true, force: true });
    }
}, 60_000);

/** The classes that have no rule in the app's CSS */
function withoutRule(classes: Iterable<string>): string[] {
    return [...new Set(classes)].filter(name => {
        const selector = '.' + name.replace(/[^\w-]/g, '\\$&');
        const rule = new RegExp(selector.replace(/[\\.[\]/()%]/g, '\\$&') + '(?![\\w\\\\-])');
        return !rule.test(css);
    });
}

/** Lists the keys of a union type; a missing or an extra one is a type error. */
const all = <T extends string>(values: Record<T, true>) => Object.keys(values) as T[];

/** Every class in the markup of `jsx` */
function classesOf(jsx: unknown): string[] {
    const container = document.createElement('div');
    render(jsx as Parameters<typeof render>[0], container);
    return [...container.querySelectorAll('[class]')].flatMap(el => [...el.classList]);
}

const prefixes = all<SizePrefix>({ 'w': true, 'h': true, 'min-w': true, 'min-h': true, 'max-w': true, 'max-h': true });
const sides = all<keyof SpacingObject>({ all: true, x: true, y: true, top: true, right: true, bottom: true, left: true });
const gapSides = all<keyof GapObject>({ all: true, x: true, y: true });

describe('every class a prop gives has CSS in the app', () => {
    it('finds a missing rule', () => {
        expect(withoutRule(['btn', 'w-1/2', 'w-81', 'w-1', 'p-1000'])).toEqual(['w-81', 'p-1000']);
    });

    it.each(prefixes)('size %s', prefix => {
        const classes = sizeValues.map(value => resolveSize(value, prefix).class);
        expect(classes).not.toContain(undefined);
        expect(withoutRule(classes as string[])).toEqual([]);
    });

    it.each(['p', 'm'] as const)('spacing %s', prefix => {
        const classes = spacingValues.flatMap(value => {
            const each = [value, ...sides.map(side => ({ [side]: value }))].map(v => resolveSpacing(v, prefix));
            expect(each.map(c => c.length)).toEqual(each.map(() => 1));
            return each.flat();
        });
        expect(new Set(classes).size).toBe(spacingValues.length * sides.length);
        expect(withoutRule(classes)).toEqual([]);
    });

    it('gap', () => {
        const classes = spacingValues.flatMap(value =>
            [value, ...gapSides.map(side => ({ [side]: value }))].flatMap(v => resolveGap(v)));
        expect(new Set(classes).size).toBe(spacingValues.length * gapSides.length);
        expect(withoutRule(classes)).toEqual([]);
    });

    it('rounded and background', () => {
        const radii = all<RadiusValue>({
            'none': true, 'sm': true, 'md': true, 'lg': true, 'xl': true, '2xl': true, '3xl': true, 'full': true,
            'box': true, 'field': true, 'selector': true,
        });
        const backgrounds = all<BackgroundColor>({
            'base-100': true, 'base-200': true, 'base-300': true, 'primary': true, 'secondary': true, 'accent': true,
            'neutral': true, 'info': true, 'success': true, 'warning': true, 'error': true,
        });
        expect(withoutRule(radii.map(value => resolveRadius(value)!))).toEqual([]);
        expect(withoutRule(backgrounds.flatMap(resolveBackground))).toEqual([]);
    });

    it('colours', () => {
        // A union, so a colour that one of these components lacks is a type error
        const colors = all<
            | RadialProgressColor | NonNullable<AvatarProps['ringColor']>
            | InputColor | RadioColor | ToggleColor | RangeColor | CheckboxColor | ChatBubbleColor
        >({
            primary: true, secondary: true, accent: true, neutral: true, info: true, success: true, warning: true, error: true,
        });
        const codeColors = all<NonNullable<CodeLine['color']>>({
            primary: true, secondary: true, accent: true, info: true, success: true, warning: true, error: true,
        });
        const classes = [
            ...colors.flatMap(color => classesOf(<>
                <RadialProgress value={1} color={color} />
                <Avatar placeholder="A" ring ringColor={color} />
                <Chat.Image placeholder="A" bgColor={color} />
                <Chat.Bubble color={color} />
                <Checkbox color={color} />
                <Input color={color} />
                <Select color={color} />
                <Textarea color={color} />
                <Radio.Standalone name="r" color={color} value="a" />
                <Toggle color={color} />
                <Range color={color} />
            </>)),
            ...codeColors.flatMap(color => classesOf(<Mockup.Code lines={[{ text: 'a', color }]} />)),
        ];
        expect(classes).toEqual(expect.arrayContaining([
            'text-neutral', 'ring-info', 'bg-error', 'text-warning', 'chat-bubble-neutral', 'input-neutral',
            'select-neutral', 'textarea-neutral', 'radio-neutral', 'toggle-neutral', 'range-neutral',
        ]));
        expect(withoutRule(classes)).toEqual([]);
    });

    it('sizes of form fields and menus', () => {
        const sizes = all<InputSize | RadioSize | ToggleSize | RangeSize | MenuSize>({
            xs: true, sm: true, md: true, lg: true, xl: true,
        });
        const classes = sizes.flatMap(size => classesOf(<>
            <Input size={size} />
            <Select size={size} />
            <Textarea size={size} />
            <Radio.Standalone name="r" size={size} value="a" />
            <Toggle size={size} />
            <Range size={size} />
            <Menu size={size} />
        </>));
        expect(classes).toEqual(expect.arrayContaining([
            'input-xl', 'select-xl', 'textarea-xl', 'radio-xl', 'toggle-xl', 'range-xl', 'menu-xl',
        ]));
        expect(withoutRule(classes)).toEqual([]);
    });

    it('mask shapes', () => {
        const shapes = all<Exclude<MaskShape, GoneFromDaisyUI5>>({
            'squircle': true, 'heart': true, 'hexagon': true, 'hexagon-2': true, 'decagon': true, 'pentagon': true,
            'diamond': true, 'circle': true, 'star': true, 'star-2': true,
            'triangle': true, 'triangle-2': true, 'triangle-3': true, 'triangle-4': true,
        });
        expect(withoutRule(shapes.flatMap(shape => classesOf(<Mask shape={shape} />)))).toEqual([]);
    });
});

/** Shapes daisyUI 4 had. The type still allows them, but daisyUI 5 has no class for them. */
type GoneFromDaisyUI5 = 'square' | 'parallelogram' | 'parallelogram-2' | 'parallelogram-3' | 'parallelogram-4';

describe('box props', () => {
    it('gives the classes of each side, the specific one last', () => {
        expect(resolveSpacing({ left: '1', x: '2', all: '4' }, 'p')).toEqual(['p-4', 'px-2', 'pl-1']);
        expect(resolveSpacing({ top: '0' }, 'm')).toEqual(['mt-0']);
        expect(resolveGap({ x: '4', y: '2' })).toEqual(['gap-x-4', 'gap-y-2']);
        expect(classesOf(<Text margin={{ bottom: '4' }}>a</Text>)).toEqual(['mb-4']);
    });

    it('passes gap through Flex, Row and Col', () => {
        for (const Box of [Flex, Row, Col]) {
            expect(classesOf(<Box gap={{ x: '4', y: '2' }} />)).toEqual(expect.arrayContaining(['gap-x-4', 'gap-y-2']));
        }
    });

    it('has no sides on gap', () => {
        // @ts-expect-error a gap has no top
        const jsx = <Flex gap={{ top: '4' }} />;
        expect(classesOf(jsx)).toEqual(['flex', 'flex-row']);
    });

    it('gives no limit for an automatic maximum', () => {
        expect(resolveSize('auto', 'max-w')).toEqual({ class: 'max-w-none' });
    });

    it('keeps values with a unit as an inline style', () => {
        expect(resolveBoxStyle({ width: '20rem', maxHeight: '50vh', height: '64' }))
            .toEqual({ className: 'h-64', style: { width: '20rem', maxHeight: '50vh' } });
    });

    it('sets the minHeight of Hero', () => {
        const container = document.createElement('div');
        render(<><Hero minHeight="100vh" /><Hero minHeight="64" /><Hero /></>, container);
        const [css, preset, none] = [...container.querySelectorAll<HTMLElement>('.hero')];
        expect(css.style.minHeight).toBe('100vh');
        expect(css.className).toBe('hero');
        expect(preset.className).toBe('hero min-h-64');
        expect(none.className).toBe('hero min-h-96');
    });
});
