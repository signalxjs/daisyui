import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { compile } from '@tailwindcss/node';
import { Scanner } from '@tailwindcss/oxide';
import { render } from 'sigx';
import * as library from '../src';
import {
    Accordion, Alert, Artboard, Avatar, Badge, Breadcrumbs, Button, ButtonGroup, Card, Carousel, Chat, Checkbox, Col,
    ColorPicker, Container, Countdown, DEFAULT_THEME_CONFIG, Diff, Divider, Drawer, Dropdown, Fieldset, FileInput, Flex,
    Footer, FormField, Heading, Hero, Icon, Indicator, Input, Join, Kbd, Label, Link, Loading, Mask, Menu, Mockup, Modal,
    Navbar, Pagination, Progress, RadialProgress, Radio, Range, Rating, Row, Select, Skeleton, Stack, Stats, Status,
    Steps, Swap, Table, Tabs, Text, Textarea, ThemeConfigurator, ThemeProvider, ThemeSelector, ThemeToggle, Timeline,
    Toast, Toggle, Tooltip,
    type AccordionVariant, type AlertLayout, type AlertStyle, type AlertVariant, type ArtboardSize, type AvatarGroupProps,
    type AvatarProps, type AvatarShape, type BadgeStyle, type BadgeVariant, type ButtonVariant, type CardVariant,
    type CheckboxColor, type CodeLine, type ContainerSize, type DropdownPosition, type FlexAlign, type FlexJustify,
    type FlexProps, type IconSize, type InputVariant, type LoadingType, type MaskShape, type ModalAlign, type ModalPosition,
    type RatingMask, type RemovedMaskShape, type StackDirection, type TabsPosition, type TabsVariant, type TextAlign,
    type TextColor, type TextSize, type TextWeight, type ToastPosition, type TooltipPosition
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
        const compiler = await compile(`@import 'tailwindcss' source(none); @plugin 'daisyui' { logs: false; }`, {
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
        // As CSS writes it: `2xl:p-1` is `.\32 xl\:p-1`
        const selector = '.' + name.replace(/[^\w-]/g, '\\$&').replace(/^\d/, '\\3$& ');
        const rule = new RegExp(selector.replace(/[\\.[\]/()%]/g, '\\$&') + '(?![\\w\\\\-])');
        return !rule.test(css);
    });
}

/** Lists the keys of a union type; a missing or an extra one is a type error. */
const all = <T extends string>(values: Record<T, true>) => Object.keys(values) as T[];

/** Every class in the markup of `jsx` */
function classesOf(jsx: unknown): string[] {
    const container = document.createElement('div');
    document.body.replaceChildren(container); // Modal renders into the body, not into the container
    render(jsx as Parameters<typeof render>[0], container);
    return [...document.body.querySelectorAll('[class]')].flatMap(el => [...el.classList]);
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
});

/** Every colour; a component that lacks one is a type error where it is used below. */
const colors = all<CheckboxColor>({
    primary: true, secondary: true, accent: true, neutral: true, info: true, success: true, warning: true, error: true,
});
const colorsButNeutral = all<NonNullable<CodeLine['color']>>({
    primary: true, secondary: true, accent: true, info: true, success: true, warning: true, error: true,
});
const sizes = all<NonNullable<AvatarProps['size']>>({ xs: true, sm: true, md: true, lg: true, xl: true });

/** Classes that have no rule on purpose */
const exceptions: Record<string, string> = {
    'theme-configurator': 'a hook for the app',
    'artboard': 'removed in daisyUI 5, Artboard is deprecated',
    'artboard-demo': 'removed in daisyUI 5, Artboard is deprecated',
    'horizontal': 'removed in daisyUI 5, Artboard is deprecated',
    ...Object.fromEntries(['1', '2', '3', '4', '5', '6'].map(n => [`phone-${n}`, 'removed in daisyUI 5, Artboard is deprecated'])),
    ...Object.fromEntries(all<RemovedMaskShape>({
        'square': true, 'parallelogram': true, 'parallelogram-2': true, 'parallelogram-3': true, 'parallelogram-4': true,
    }).map(shape => [`mask-${shape}`, 'removed in daisyUI 5, the shape is deprecated'])),
};

type Component = {
    [K in keyof typeof library]: K extends Capitalize<K> ? (K extends Uppercase<K> ? never : K) : never
}[keyof typeof library];

/**
 * Every component the package exports, in every form its props can give it. A
 * new export without an entry is a type error, and so is a new value in one of
 * the unions passed to `all`.
 */
const gallery: Record<Exclude<Component, PartOfAnother>, () => unknown[]> = {
    ThemeProvider: () => [<ThemeProvider>a</ThemeProvider>],
    ThemeSelector: () => [<ThemeSelector />],
    ThemeToggle: () => [<ThemeToggle />],
    ThemeConfigurator: () => [<ThemeConfigurator />, <ThemeConfigurator><b>a</b></ThemeConfigurator>],
    ColorPicker: () => [<ColorPicker label="a" value={DEFAULT_THEME_CONFIG.colors.primary} />],

    Icon: () => all<IconSize>({ 'xs': true, 'sm': true, 'md': true, 'lg': true, 'xl': true, '2xl': true })
        .map(size => <Icon icon="flex" size={size} />),

    Button: () => [
        ...all<ButtonVariant>({
            primary: true, secondary: true, accent: true, info: true, success: true, warning: true, error: true,
            ghost: true, link: true, neutral: true,
        }).map(variant => <Button variant={variant} />),
        ...sizes.map(size => <Button size={size} />),
        <Button outline wide loading active />, <Button soft block circle />, <Button dash square disabled />,
    ],
    ButtonGroup: () => [<ButtonGroup vertical />, <ButtonGroup horizontal />],

    Input: () => [...colors.map(c => <Input color={c} />), ...sizes.map(s => <Input size={s} />), ...inputVariants.map(v => <Input variant={v} />)],
    Select: () => [
        ...colors.map(c => <Select color={c} />), ...sizes.map(s => <Select size={s} />),
        ...inputVariants.map(v => <Select variant={v} options={[{ value: 'a', label: 'a' }]} />),
    ],
    Textarea: () => [...colors.map(c => <Textarea color={c} />), ...sizes.map(s => <Textarea size={s} />), ...inputVariants.map(v => <Textarea variant={v} />)],
    Checkbox: () => [...colors.map(c => <Checkbox color={c} label="a" />), ...sizes.map(s => <Checkbox size={s} />)],
    Toggle: () => [...colors.map(c => <Toggle color={c} label="a" />), ...sizes.map(s => <Toggle size={s} />)],
    Range: () => [...colors.map(c => <Range color={c} />), ...sizes.map(s => <Range size={s} />)],
    Radio: () => [
        ...colors.map(c => <Radio.Standalone name="a" value="a" label="a" color={c} />),
        ...sizes.map(s => <Radio.Standalone name="a" value="a" size={s} />),
        <Radio name="a"><Radio.Item value="a" label="a" /></Radio>,
    ],
    FormField: () => [<FormField label="a"><Input /></FormField>],
    Fieldset: () => [<Fieldset><Fieldset.Legend>a</Fieldset.Legend></Fieldset>],
    Label: () => [<Label>a</Label>],

    Container: () => all<ContainerSize>({ sm: true, md: true, lg: true, xl: true, '2xl': true, full: true })
        .map(size => <Container size={size} />),
    Card: () => [
        ...all<CardVariant>({ 'normal': true, 'compact': true, 'side': true, 'bordered': true, 'image-full': true })
            .map(variant => <Card variant={variant} />),
        ...([true, 'sm', 'md', 'lg', 'xl'] as const).map(shadow => <Card shadow={shadow} />),
        <Card bordered glass imageFull>
            <Card.Image src="a" />
            <Card.Body center><Card.Title>a</Card.Title><Card.Actions /></Card.Body>
            <Card.Body><Card.Actions justify="start" /><Card.Actions justify="center" /><Card.Actions justify="end" /></Card.Body>
        </Card>,
    ],
    Stack: () => all<StackDirection>({ top: true, bottom: true, start: true, end: true }).map(d => <Stack direction={d} />),
    Flex: () => [
        ...all<NonNullable<FlexProps['direction']>>({ 'row': true, 'col': true, 'row-reverse': true, 'col-reverse': true })
            .map(direction => <Flex direction={direction} />),
        ...all<FlexAlign>({ start: true, center: true, end: true, stretch: true, baseline: true }).map(a => <Flex align={a} />),
        ...all<FlexJustify>({ start: true, center: true, end: true, between: true, around: true, evenly: true })
            .map(justify => <Flex justify={justify} />),
        <Flex wrap inline grow shrink />,
    ],
    Row: () => [<Row />, <Row reverse />],
    Col: () => [<Col />, <Col reverse />],
    Divider: () => [<Divider />, <Divider vertical>a</Divider>],
    Hero: () => [<Hero overlay bgImage="a"><Hero.Content>a</Hero.Content></Hero>],
    Footer: () => [<Footer />, <Footer center />],
    Join: () => [<Join vertical><Join.Item /></Join>, <Join horizontal />],
    Link: () => [...colors.map(color => <Link color={color} href="a">a</Link>), <Link href="a" hover>a</Link>],
    Chat: () => [
        ...colors.map(color => <Chat.Bubble color={color} />), ...colors.map(c => <Chat.Image placeholder="a" bgColor={c} />),
        <Chat start><Chat.Image src="a" /><Chat.Header name="a" time="b" /><Chat.Footer /></Chat>, <Chat end />,
    ],
    Artboard: () => all<ArtboardSize>({ 1: true, 2: true, 3: true, 4: true, 5: true, 6: true })
        .map(size => <Artboard size={size} horizontal />),
    Mockup: () => [
        <Mockup.Browser />, <Mockup.Phone />, <Mockup.Window />,
        <Mockup.Code lines={[{ text: 'a' }, ...colorsButNeutral.map(color => ({ text: 'a', color }))]} />,
    ],
    Carousel: () => [
        ...(['start', 'center', 'end'] as const).map(snap => <Carousel snap={snap} items={[{ id: 'a', content: () => 'a' }]} />),
        <Carousel center vertical fullWidth items={[{ id: 'a', content: () => 'a' }]}><Carousel.Item fullWidth /></Carousel>,
    ],
    Mask: () => all<MaskShape>({
        'squircle': true, 'heart': true, 'hexagon': true, 'hexagon-2': true, 'decagon': true, 'pentagon': true,
        'diamond': true, 'circle': true, 'star': true, 'star-2': true,
        'triangle': true, 'triangle-2': true, 'triangle-3': true, 'triangle-4': true,
        'square': true, 'parallelogram': true, 'parallelogram-2': true, 'parallelogram-3': true, 'parallelogram-4': true,
    }).map(shape => <Mask shape={shape} />),

    Modal: () => [
        ...all<ModalPosition>({ top: true, middle: true, bottom: true }).map(position => <Modal position={position} />),
        ...all<ModalAlign>({ start: true, end: true }).map(align => <Modal align={align} />),
        <Modal><Modal.Header>a</Modal.Header><Modal.Body>a</Modal.Body><Modal.Actions>a</Modal.Actions></Modal>,
    ],
    Badge: () => [
        ...all<BadgeVariant>({
            primary: true, secondary: true, accent: true, info: true, success: true, warning: true, error: true,
            ghost: true, neutral: true,
        }).map(variant => <Badge variant={variant} outline />),
        ...all<BadgeStyle>({ outline: true, soft: true, dash: true, ghost: true }).map(s => <Badge badgeStyle={s} />),
        ...sizes.map(size => <Badge size={size} />),
    ],
    Loading: () => [
        ...all<LoadingType>({ spinner: true, dots: true, ring: true, ball: true, bars: true, infinity: true }).map(l => <Loading type={l} />),
        ...sizes.map(size => <Loading size={size} />), ...colors.map(color => <Loading color={color} />),
    ],
    Alert: () => [
        ...all<AlertVariant>({ info: true, success: true, warning: true, error: true }).map(variant => <Alert variant={variant} />),
        ...all<AlertStyle>({ outline: true, dash: true, soft: true }).map(s => <Alert alertStyle={s} />),
        ...all<AlertLayout>({ vertical: true, horizontal: true }).map(layout => <Alert layout={layout} />),
    ],
    Progress: () => colors.map(color => <Progress color={color} />),
    Tooltip: () => [
        ...all<TooltipPosition>({ top: true, bottom: true, left: true, right: true }).map(position => <Tooltip position={position} />),
        ...colors.map(color => <Tooltip color={color} open><Tooltip.Content>a</Tooltip.Content></Tooltip>),
    ],
    Accordion: () => all<AccordionVariant>({ arrow: true, plus: true, none: true }).flatMap(variant => [
        ...(['radio', 'details'] as const).flatMap(type => [true, false].map(join =>
            <Accordion variant={variant} type={type} join={join} items={[{ id: 'a', title: 'a', content: 'a' }]} />)),
        <Accordion.Collapse title="a" variant={variant} forceOpen />, <Accordion.Collapse title="a" variant={variant} forceClose />,
        <Accordion><Accordion.Item title="a" variant={variant} forceOpen /><Accordion.Item title="b" type="details" forceClose /></Accordion>,
    ]),
    FileInput: () => [...colors.map(c => <FileInput color={c} />), ...sizes.map(s => <FileInput size={s} ghost />)],
    Rating: () => [
        ...all<RatingMask>({
            'star': true, 'star-2': true, 'heart': true, 'circle': true, 'diamond': true, 'hexagon': true, 'decagon': true, 'triangle': true,
        }).map(mask => <Rating mask={mask} half />),
        ...sizes.map(size => <Rating size={size} readOnly />), ...colorsButNeutral.map(color => <Rating color={color} />),
    ],
    Skeleton: () => [<Skeleton />, <Skeleton text />],
    Steps: () => [
        <Steps vertical items={colors.map(color => ({ id: color, label: color, color }))} />,
        <Steps horizontal>{colors.map(color => <Steps.Step color={color}>a</Steps.Step>)}</Steps>,
    ],
    Timeline: () => [
        <Timeline vertical snap compact>
            <Timeline.Item><Timeline.Start boxed /><Timeline.Middle /><Timeline.End boxed />{colors.map(c => <Timeline.Hr color={c} />)}</Timeline.Item>
        </Timeline>,
        <Timeline horizontal />,
    ],
    Toast: () => all<ToastPosition>({
        'top-start': true, 'top-center': true, 'top-end': true, 'middle-start': true, 'middle-center': true, 'middle-end': true,
        'bottom-start': true, 'bottom-center': true, 'bottom-end': true,
    }).map(position => <Toast position={position} />),
    Kbd: () => sizes.map(size => <Kbd size={size} />),
    RadialProgress: () => colors.map(color => <RadialProgress value={1} color={color} />),
    Countdown: () => [<Countdown value={1} />, <Countdown value={1} digits={2} />, <Countdown value={1} digits={3} />],
    Diff: () => [<Diff><Diff.Item1 /><Diff.Item2 /><Diff.Resizer /></Diff>],
    Swap: () => [<Swap rotate active><Swap.On /><Swap.Off /><Swap.Indeterminate /></Swap>, <Swap flip />],
    Indicator: () => (['start', 'center', 'end'] as const).flatMap(horizontal => (['top', 'middle', 'bottom'] as const)
        .map(vertical => <Indicator><Indicator.Item horizontal={horizontal} vertical={vertical} /></Indicator>)),
    Status: () => [...colors.map(color => <Status color={color} />), ...sizes.map(size => <Status size={size} />)],

    Tabs: () => [
        ...all<TabsVariant>({ border: true, lift: true, box: true }).map(variant => <Tabs variant={variant} activeTab="a" tabs={tabs} />),
        ...all<TabsPosition>({ top: true, bottom: true }).map(position => <Tabs position={position} activeTab="a" tabs={tabs} />),
        ...sizes.map(size => <Tabs size={size} activeTab="b" tabs={tabs.map(({ id, label }) => ({ id, label }))} />),
    ],
    Menu: () => [
        ...sizes.map(size => <Menu size={size} />),
        <Menu horizontal><Menu.Title>a</Menu.Title><Menu.Item value="a" active>a</Menu.Item><Menu.Item disabled>a</Menu.Item><Menu.Item submenu>a</Menu.Item></Menu>,
    ],
    Dropdown: () => all<DropdownPosition>({ end: true, top: true, bottom: true, left: true, right: true })
        .map(position => <Dropdown position={position} hover />),
    Drawer: () => [<Drawer side="left" />, <Drawer side="right" responsive />],
    Breadcrumbs: () => [<Breadcrumbs items={[{ id: 'a', label: 'a', href: 'a' }, { id: 'b', label: 'b' }]} />],
    Navbar: () => [<Navbar slots={{ start: () => 'a', center: () => 'a', end: () => 'a' }} />],
    Pagination: () => [<Pagination currentPage={2} totalPages={3} />],

    Table: () => [
        ...sizes.map(size => <Table size={size} />),
        <Table zebra pinRows pinCols>
            <Table.Head><Table.Row><Table.Th>a</Table.Th></Table.Row></Table.Head>
            <Table.Body><Table.Row hover><Table.Td>a</Table.Td></Table.Row><Table.Row active /></Table.Body>
            <Table.Foot />
        </Table>,
    ],
    Avatar: () => [
        ...sizes.map(size => <Avatar src="a" size={size} />),
        ...all<AvatarShape>({ circle: true, rounded: true, square: true, squircle: true, hexagon: true, heart: true })
            .map(shape => <Avatar placeholder="a" shape={shape} />),
        ...colors.map(color => <Avatar placeholder="a" ring ringColor={color} />),
        <Avatar src="a" online />, <Avatar src="a" offline />,
        ...([0, 1, 2, 3, 4, 5, 6, 8, 10] satisfies AvatarGroupProps['spacing'][]).map(spacing => <Avatar.Group spacing={spacing} />),
    ],
    Stats: () => [
        <Stats vertical shadow>
            <Stats.Item><Stats.Title /><Stats.Value /><Stats.Desc /><Stats.Figure /><Stats.Actions /></Stats.Item>
        </Stats>,
        <Stats horizontal />,
    ],

    Text: () => [
        ...textSizes.map(size => <Text size={size} />), ...textColors.map(color => <Text color={color} />),
        ...all<TextWeight>({ thin: true, light: true, normal: true, medium: true, semibold: true, bold: true, extrabold: true })
            .map(weight => <Text weight={weight} />),
        ...all<TextAlign>({ left: true, center: true, right: true, justify: true }).map(align => <Text align={align} />),
        ...[true, 1, 2, 3, 4, 5, 6].map(truncate => <Text truncate={truncate} />),
        <Text italic underline uppercase nowrap />, <Text lineThrough lowercase />, <Text capitalize />,
    ],
    Heading: () => ([1, 2, 3, 4, 5, 6] as const).map(level => <Heading level={level}>a</Heading>),
};

/** Exports that are also reached through their component, as `Chat.Bubble` */
type PartOfAnother =
    | 'HeroContent' | 'JoinItem' | 'CarouselItem' | `Chat${string}` & Exclude<Component, 'Chat'>
    | `Mockup${string}` & Exclude<Component, 'Mockup'>;

const inputVariants = all<InputVariant>({ bordered: true, ghost: true });
const tabs = [{ id: 'a', label: 'a', content: 'a' }, { id: 'b', label: 'b', content: 'b', disabled: true }];
const textSizes = all<TextSize>({
    'xs': true, 'sm': true, 'base': true, 'lg': true, 'xl': true, '2xl': true, '3xl': true, '4xl': true, '5xl': true,
});
const textColors = all<TextColor>({
    'base': true, 'muted': true, 'faint': true,
    'primary': true, 'secondary': true, 'accent': true, 'neutral': true, 'info': true, 'success': true, 'warning': true, 'error': true,
    'primary-content': true, 'secondary-content': true, 'accent-content': true, 'neutral-content': true,
    'info-content': true, 'success-content': true, 'warning-content': true, 'error-content': true,
});

describe('every class a component renders has CSS in the app', () => {
    it.each(Object.entries(gallery))('%s', (_name, forms) => {
        const classes = forms().flatMap(classesOf);
        expect(withoutRule(classes).filter(name => !(name in exceptions))).toEqual([]);
    });

    it('needs every exception', () => {
        const without = withoutRule(Object.values(gallery).flatMap(forms => forms().flatMap(classesOf)));
        expect(without.sort()).toEqual(Object.keys(exceptions).sort());
    });
});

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
