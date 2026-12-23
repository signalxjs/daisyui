import { type Define } from 'sigx';

// ============================================================================
// Spacing System
// ============================================================================

/** Every step of the spacing scale. The types and the Tailwind test read this list. */
export const spacingValues = ['0', '1', '2', '3', '4', '5', '6', '8', '10', '12'] as const;

/** Spacing scale values (matches Tailwind spacing) */
export type SpacingValue = typeof spacingValues[number];

/** Directional spacing object */
export type SpacingObject = {
    /** All sides */
    all?: SpacingValue;
    /** Horizontal (left + right) */
    x?: SpacingValue;
    /** Vertical (top + bottom) */
    y?: SpacingValue;
    /** Top only */
    top?: SpacingValue;
    /** Right only */
    right?: SpacingValue;
    /** Bottom only */
    bottom?: SpacingValue;
    /** Left only */
    left?: SpacingValue;
};

/** Flexible spacing - can be a single value or directional object */
export type Spacing = SpacingValue | SpacingObject;

/** Gap between rows and columns. A gap has no sides, so only `all`, `x` and `y`. */
export type GapObject = {
    /** Between columns and rows */
    all?: SpacingValue;
    /** Between columns */
    x?: SpacingValue;
    /** Between rows */
    y?: SpacingValue;
};

/** Gap - can be a single value or an object */
export type Gap = SpacingValue | GapObject;

// Tailwind only generates classes it finds written out in the files it scans.
// Every class below must therefore stand here in full: one put together at run
// time (`p-${value}`) gets no CSS in the app. `tailwind.test.ts` checks this.
const paddingClasses: Record<keyof SpacingObject, Record<SpacingValue, string>> = {
    all: {
        0: 'p-0', 1: 'p-1', 2: 'p-2', 3: 'p-3', 4: 'p-4', 5: 'p-5',
        6: 'p-6', 8: 'p-8', 10: 'p-10', 12: 'p-12',
    },
    x: {
        0: 'px-0', 1: 'px-1', 2: 'px-2', 3: 'px-3', 4: 'px-4', 5: 'px-5',
        6: 'px-6', 8: 'px-8', 10: 'px-10', 12: 'px-12',
    },
    y: {
        0: 'py-0', 1: 'py-1', 2: 'py-2', 3: 'py-3', 4: 'py-4', 5: 'py-5',
        6: 'py-6', 8: 'py-8', 10: 'py-10', 12: 'py-12',
    },
    top: {
        0: 'pt-0', 1: 'pt-1', 2: 'pt-2', 3: 'pt-3', 4: 'pt-4', 5: 'pt-5',
        6: 'pt-6', 8: 'pt-8', 10: 'pt-10', 12: 'pt-12',
    },
    right: {
        0: 'pr-0', 1: 'pr-1', 2: 'pr-2', 3: 'pr-3', 4: 'pr-4', 5: 'pr-5',
        6: 'pr-6', 8: 'pr-8', 10: 'pr-10', 12: 'pr-12',
    },
    bottom: {
        0: 'pb-0', 1: 'pb-1', 2: 'pb-2', 3: 'pb-3', 4: 'pb-4', 5: 'pb-5',
        6: 'pb-6', 8: 'pb-8', 10: 'pb-10', 12: 'pb-12',
    },
    left: {
        0: 'pl-0', 1: 'pl-1', 2: 'pl-2', 3: 'pl-3', 4: 'pl-4', 5: 'pl-5',
        6: 'pl-6', 8: 'pl-8', 10: 'pl-10', 12: 'pl-12',
    },
};

const marginClasses: Record<keyof SpacingObject, Record<SpacingValue, string>> = {
    all: {
        0: 'm-0', 1: 'm-1', 2: 'm-2', 3: 'm-3', 4: 'm-4', 5: 'm-5',
        6: 'm-6', 8: 'm-8', 10: 'm-10', 12: 'm-12',
    },
    x: {
        0: 'mx-0', 1: 'mx-1', 2: 'mx-2', 3: 'mx-3', 4: 'mx-4', 5: 'mx-5',
        6: 'mx-6', 8: 'mx-8', 10: 'mx-10', 12: 'mx-12',
    },
    y: {
        0: 'my-0', 1: 'my-1', 2: 'my-2', 3: 'my-3', 4: 'my-4', 5: 'my-5',
        6: 'my-6', 8: 'my-8', 10: 'my-10', 12: 'my-12',
    },
    top: {
        0: 'mt-0', 1: 'mt-1', 2: 'mt-2', 3: 'mt-3', 4: 'mt-4', 5: 'mt-5',
        6: 'mt-6', 8: 'mt-8', 10: 'mt-10', 12: 'mt-12',
    },
    right: {
        0: 'mr-0', 1: 'mr-1', 2: 'mr-2', 3: 'mr-3', 4: 'mr-4', 5: 'mr-5',
        6: 'mr-6', 8: 'mr-8', 10: 'mr-10', 12: 'mr-12',
    },
    bottom: {
        0: 'mb-0', 1: 'mb-1', 2: 'mb-2', 3: 'mb-3', 4: 'mb-4', 5: 'mb-5',
        6: 'mb-6', 8: 'mb-8', 10: 'mb-10', 12: 'mb-12',
    },
    left: {
        0: 'ml-0', 1: 'ml-1', 2: 'ml-2', 3: 'ml-3', 4: 'ml-4', 5: 'ml-5',
        6: 'ml-6', 8: 'ml-8', 10: 'ml-10', 12: 'ml-12',
    },
};

const gapClasses: Record<keyof GapObject, Record<SpacingValue, string>> = {
    all: {
        0: 'gap-0', 1: 'gap-1', 2: 'gap-2', 3: 'gap-3', 4: 'gap-4', 5: 'gap-5',
        6: 'gap-6', 8: 'gap-8', 10: 'gap-10', 12: 'gap-12',
    },
    x: {
        0: 'gap-x-0', 1: 'gap-x-1', 2: 'gap-x-2', 3: 'gap-x-3', 4: 'gap-x-4', 5: 'gap-x-5',
        6: 'gap-x-6', 8: 'gap-x-8', 10: 'gap-x-10', 12: 'gap-x-12',
    },
    y: {
        0: 'gap-y-0', 1: 'gap-y-1', 2: 'gap-y-2', 3: 'gap-y-3', 4: 'gap-y-4', 5: 'gap-y-5',
        6: 'gap-y-6', 8: 'gap-y-8', 10: 'gap-y-10', 12: 'gap-y-12',
    },
};

/** From general to specific: an individual side wins over x/y, which win over all. */
const spacingKeys = ['all', 'x', 'y', 'top', 'right', 'bottom', 'left'] as const;
const gapKeys = ['all', 'x', 'y'] as const;

function lookUpClasses<K extends keyof SpacingObject>(
    value: SpacingValue | Partial<Record<K, SpacingValue>> | undefined,
    keys: readonly K[],
    classes: NoInfer<Record<'all' | K, Record<SpacingValue, string>>>
): string[] {
    if (!value) return [];
    if (typeof value === 'string') return classes.all[value] ? [classes.all[value]] : [];

    const result: string[] = [];
    for (const key of keys) {
        const step = value[key];
        if (step && classes[key][step]) result.push(classes[key][step]);
    }
    return result;
}

/** Resolves padding or margin to Tailwind classes */
export function resolveSpacing(value: Spacing | undefined, prefix: 'p' | 'm'): string[] {
    return lookUpClasses(value, spacingKeys, prefix === 'p' ? paddingClasses : marginClasses);
}

/** Resolves a gap to Tailwind classes */
export function resolveGap(value: Gap | undefined): string[] {
    return lookUpClasses(value, gapKeys, gapClasses);
}

// ============================================================================
// Border Radius
// ============================================================================

/**
 * Border radius values. `box` / `field` / `selector` are the theme-derived
 * daisyUI radii (`--radius-box` for cards/modals/panels, `--radius-field` for
 * buttons/inputs/tabs/menu-items, `--radius-selector` for checkboxes/toggles/
 * badges) — they track the active theme. The `sm`..`3xl`/`full` scale is fixed.
 */
export type RadiusValue =
    | 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | 'full'
    | 'box' | 'field' | 'selector';

/** Resolves radius to Tailwind class. Boolean `true` → the theme box radius. */
export function resolveRadius(value: RadiusValue | boolean | undefined): string | undefined {
    if (value === undefined) return undefined;
    if (value === true) return 'rounded-box';
    if (value === false) return undefined;

    const radiusMap: Record<RadiusValue, string> = {
        'none': 'rounded-none',
        'sm': 'rounded-sm',
        'md': 'rounded-md',
        'lg': 'rounded-lg',
        'xl': 'rounded-xl',
        '2xl': 'rounded-2xl',
        '3xl': 'rounded-3xl',
        'full': 'rounded-full',
        'box': 'rounded-box',
        'field': 'rounded-field',
        'selector': 'rounded-selector',
    };

    return radiusMap[value];
}

// ============================================================================
// Size (Width / Height)
// ============================================================================

/** Every size preset. The types, the lookup and the Tailwind test read this list. */
export const sizeValues = [
    '0', '1', '2', '3', '4', '5', '6', '8', '10', '12', '16', '20', '24', '32', '40', '48', '52', '56', '60', '64', '72', '80', '96',
    'auto', 'full', 'screen', 'min', 'max', 'fit',
    '1/2', '1/3', '2/3', '1/4', '2/4', '3/4', '1/5', '2/5', '3/5', '4/5', '1/6', '5/6'
] as const;

/** Predefined Tailwind size values */
export type TailwindSizeValue = typeof sizeValues[number];

/**
 * Explicit CSS size values that carry a unit, plus `calc()`/`var()`.
 * Requiring a unit here is what makes a bare non-preset number (e.g. `"560"`)
 * a type error — guiding callers to a preset or a unitful value.
 */
export type CssSize =
    | `${number}px` | `${number}rem` | `${number}em` | `${number}ch`
    | `${number}%` | `${number}vh` | `${number}vw` | `${number}vmin` | `${number}vmax`
    | `${number}dvh` | `${number}dvw` | `${number}svh` | `${number}lvh`
    | `calc(${string})` | `var(${string})`;

/**
 * Size value — a Tailwind step preset (autocompleted) or an explicit CSS value.
 *
 * Presets follow Tailwind's spacing scale where the number is the ×0.25rem step,
 * NOT pixels: `width="56"` → `w-56` = 14rem (224px). For an absolute size, pass a
 * unit: `width="560px"`, `width="50%"`, `width="calc(100% - 2rem)"`. A bare
 * non-preset number like `"560"` is rejected by the type — add a unit or use a
 * preset. For anything exotic, use the `class` escape hatch.
 *
 * @example
 * width="48"                 // w-48 (12rem) — Tailwind step
 * width="full"               // w-full (100%)
 * width="1/2"                // w-1/2 (50%)
 * width="560px"              // style="width: 560px"
 * width="70%"                // style="width: 70%"
 * width="calc(100% - 2rem)"  // style="width: calc(100% - 2rem)"
 */
export type SizeValue = TailwindSizeValue | CssSize;

/** What a size applies to: the prefix of its Tailwind class */
export type SizePrefix = 'w' | 'h' | 'min-w' | 'min-h' | 'max-w' | 'max-h';

// Written out in full for Tailwind, like the spacing classes above. CSS has no
// `max-width: auto`; no limit is `none`.
const sizeClasses: Record<SizePrefix, Record<TailwindSizeValue, string>> = {
    w: {
        0: 'w-0', 1: 'w-1', 2: 'w-2', 3: 'w-3', 4: 'w-4', 5: 'w-5',
        6: 'w-6', 8: 'w-8', 10: 'w-10', 12: 'w-12', 16: 'w-16', 20: 'w-20',
        24: 'w-24', 32: 'w-32', 40: 'w-40', 48: 'w-48', 52: 'w-52', 56: 'w-56',
        60: 'w-60', 64: 'w-64', 72: 'w-72', 80: 'w-80', 96: 'w-96',
        auto: 'w-auto', full: 'w-full', screen: 'w-screen', min: 'w-min', max: 'w-max', fit: 'w-fit',
        '1/2': 'w-1/2', '1/3': 'w-1/3', '2/3': 'w-2/3', '1/4': 'w-1/4', '2/4': 'w-2/4', '3/4': 'w-3/4',
        '1/5': 'w-1/5', '2/5': 'w-2/5', '3/5': 'w-3/5', '4/5': 'w-4/5', '1/6': 'w-1/6', '5/6': 'w-5/6',
    },
    h: {
        0: 'h-0', 1: 'h-1', 2: 'h-2', 3: 'h-3', 4: 'h-4', 5: 'h-5',
        6: 'h-6', 8: 'h-8', 10: 'h-10', 12: 'h-12', 16: 'h-16', 20: 'h-20',
        24: 'h-24', 32: 'h-32', 40: 'h-40', 48: 'h-48', 52: 'h-52', 56: 'h-56',
        60: 'h-60', 64: 'h-64', 72: 'h-72', 80: 'h-80', 96: 'h-96',
        auto: 'h-auto', full: 'h-full', screen: 'h-screen', min: 'h-min', max: 'h-max', fit: 'h-fit',
        '1/2': 'h-1/2', '1/3': 'h-1/3', '2/3': 'h-2/3', '1/4': 'h-1/4', '2/4': 'h-2/4', '3/4': 'h-3/4',
        '1/5': 'h-1/5', '2/5': 'h-2/5', '3/5': 'h-3/5', '4/5': 'h-4/5', '1/6': 'h-1/6', '5/6': 'h-5/6',
    },
    'min-w': {
        0: 'min-w-0', 1: 'min-w-1', 2: 'min-w-2', 3: 'min-w-3', 4: 'min-w-4', 5: 'min-w-5',
        6: 'min-w-6', 8: 'min-w-8', 10: 'min-w-10', 12: 'min-w-12', 16: 'min-w-16', 20: 'min-w-20',
        24: 'min-w-24', 32: 'min-w-32', 40: 'min-w-40', 48: 'min-w-48', 52: 'min-w-52', 56: 'min-w-56',
        60: 'min-w-60', 64: 'min-w-64', 72: 'min-w-72', 80: 'min-w-80', 96: 'min-w-96',
        auto: 'min-w-auto', full: 'min-w-full', screen: 'min-w-screen', min: 'min-w-min', max: 'min-w-max', fit: 'min-w-fit',
        '1/2': 'min-w-1/2', '1/3': 'min-w-1/3', '2/3': 'min-w-2/3', '1/4': 'min-w-1/4', '2/4': 'min-w-2/4', '3/4': 'min-w-3/4',
        '1/5': 'min-w-1/5', '2/5': 'min-w-2/5', '3/5': 'min-w-3/5', '4/5': 'min-w-4/5', '1/6': 'min-w-1/6', '5/6': 'min-w-5/6',
    },
    'min-h': {
        0: 'min-h-0', 1: 'min-h-1', 2: 'min-h-2', 3: 'min-h-3', 4: 'min-h-4', 5: 'min-h-5',
        6: 'min-h-6', 8: 'min-h-8', 10: 'min-h-10', 12: 'min-h-12', 16: 'min-h-16', 20: 'min-h-20',
        24: 'min-h-24', 32: 'min-h-32', 40: 'min-h-40', 48: 'min-h-48', 52: 'min-h-52', 56: 'min-h-56',
        60: 'min-h-60', 64: 'min-h-64', 72: 'min-h-72', 80: 'min-h-80', 96: 'min-h-96',
        auto: 'min-h-auto', full: 'min-h-full', screen: 'min-h-screen', min: 'min-h-min', max: 'min-h-max', fit: 'min-h-fit',
        '1/2': 'min-h-1/2', '1/3': 'min-h-1/3', '2/3': 'min-h-2/3', '1/4': 'min-h-1/4', '2/4': 'min-h-2/4', '3/4': 'min-h-3/4',
        '1/5': 'min-h-1/5', '2/5': 'min-h-2/5', '3/5': 'min-h-3/5', '4/5': 'min-h-4/5', '1/6': 'min-h-1/6', '5/6': 'min-h-5/6',
    },
    'max-w': {
        0: 'max-w-0', 1: 'max-w-1', 2: 'max-w-2', 3: 'max-w-3', 4: 'max-w-4', 5: 'max-w-5',
        6: 'max-w-6', 8: 'max-w-8', 10: 'max-w-10', 12: 'max-w-12', 16: 'max-w-16', 20: 'max-w-20',
        24: 'max-w-24', 32: 'max-w-32', 40: 'max-w-40', 48: 'max-w-48', 52: 'max-w-52', 56: 'max-w-56',
        60: 'max-w-60', 64: 'max-w-64', 72: 'max-w-72', 80: 'max-w-80', 96: 'max-w-96',
        auto: 'max-w-none', full: 'max-w-full', screen: 'max-w-screen', min: 'max-w-min', max: 'max-w-max', fit: 'max-w-fit',
        '1/2': 'max-w-1/2', '1/3': 'max-w-1/3', '2/3': 'max-w-2/3', '1/4': 'max-w-1/4', '2/4': 'max-w-2/4', '3/4': 'max-w-3/4',
        '1/5': 'max-w-1/5', '2/5': 'max-w-2/5', '3/5': 'max-w-3/5', '4/5': 'max-w-4/5', '1/6': 'max-w-1/6', '5/6': 'max-w-5/6',
    },
    'max-h': {
        0: 'max-h-0', 1: 'max-h-1', 2: 'max-h-2', 3: 'max-h-3', 4: 'max-h-4', 5: 'max-h-5',
        6: 'max-h-6', 8: 'max-h-8', 10: 'max-h-10', 12: 'max-h-12', 16: 'max-h-16', 20: 'max-h-20',
        24: 'max-h-24', 32: 'max-h-32', 40: 'max-h-40', 48: 'max-h-48', 52: 'max-h-52', 56: 'max-h-56',
        60: 'max-h-60', 64: 'max-h-64', 72: 'max-h-72', 80: 'max-h-80', 96: 'max-h-96',
        auto: 'max-h-none', full: 'max-h-full', screen: 'max-h-screen', min: 'max-h-min', max: 'max-h-max', fit: 'max-h-fit',
        '1/2': 'max-h-1/2', '1/3': 'max-h-1/3', '2/3': 'max-h-2/3', '1/4': 'max-h-1/4', '2/4': 'max-h-2/4', '3/4': 'max-h-3/4',
        '1/5': 'max-h-1/5', '2/5': 'max-h-2/5', '3/5': 'max-h-3/5', '4/5': 'max-h-4/5', '1/6': 'max-h-1/6', '5/6': 'max-h-5/6',
    },
};

/** CSS property names for size prefixes */
const sizeCssProps: Record<SizePrefix, string> = {
    'w': 'width',
    'h': 'height',
    'min-w': 'minWidth',
    'min-h': 'minHeight',
    'max-w': 'maxWidth',
    'max-h': 'maxHeight',
};

/** Result of resolving a size - either a class or inline style */
export type SizeResult = {
    class?: string;
    style?: { property: string; value: string };
};

/** 
 * Resolves size to Tailwind class OR inline style for arbitrary values.
 * Tailwind presets become classes, arbitrary CSS values become inline styles.
 */
export function resolveSize(value: SizeValue | undefined, prefix: SizePrefix): SizeResult {
    if (!value) return {};

    // Check if it's a predefined Tailwind value
    const presetClass = sizeClasses[prefix][value as TailwindSizeValue] as string | undefined;
    if (presetClass) return { class: presetClass };

    // Safety net for untyped (JS) callers: a bare number isn't valid CSS without
    // a unit, so coerce to px rather than emitting an ignored `width: 560`.
    const cssValue = /^-?\d+(\.\d+)?$/.test(value) ? `${value}px` : value;

    // Otherwise, treat as an explicit CSS value - use inline style
    return {
        style: {
            property: sizeCssProps[prefix],
            value: cssValue
        }
    };
}

// ============================================================================
// Colors / Background
// ============================================================================

/** DaisyUI semantic background colors */
export type BackgroundColor = 
    | 'base-100' | 'base-200' | 'base-300'
    | 'primary' | 'secondary' | 'accent' | 'neutral'
    | 'info' | 'success' | 'warning' | 'error';

/** Resolves background to Tailwind classes (bg + text color) */
export function resolveBackground(value: BackgroundColor | undefined): string[] {
    if (!value) return [];
    
    const bgMap: Record<BackgroundColor, string[]> = {
        'base-100': ['bg-base-100'],
        'base-200': ['bg-base-200'],
        'base-300': ['bg-base-300'],
        'primary': ['bg-primary', 'text-primary-content'],
        'secondary': ['bg-secondary', 'text-secondary-content'],
        'accent': ['bg-accent', 'text-accent-content'],
        'neutral': ['bg-neutral', 'text-neutral-content'],
        'info': ['bg-info', 'text-info-content'],
        'success': ['bg-success', 'text-success-content'],
        'warning': ['bg-warning', 'text-warning-content'],
        'error': ['bg-error', 'text-error-content'],
    };
    
    return bgMap[value];
}

// ============================================================================
// Common Style Props (reusable across components)
// ============================================================================

/** Common styling props that can be mixed into any component */
export type StyleProps = 
    & Define.Prop<'padding', Spacing, false>
    & Define.Prop<'margin', Spacing, false>
    & Define.Prop<'rounded', RadiusValue | boolean, false>
    & Define.Prop<'background', BackgroundColor, false>
    & Define.Prop<'class', string, false>;

/** Resolves all style props to class array */
export function resolveStyleProps(props: {
    padding?: Spacing;
    margin?: Spacing;
    rounded?: RadiusValue | boolean;
    background?: BackgroundColor;
    class?: string;
}): string[] {
    const classes: string[] = [];
    
    classes.push(...resolveSpacing(props.padding, 'p'));
    classes.push(...resolveSpacing(props.margin, 'm'));
    
    const radiusClass = resolveRadius(props.rounded);
    if (radiusClass) classes.push(radiusClass);
    
    classes.push(...resolveBackground(props.background));

    if (props.class) classes.push(props.class);

    return classes;
}

/**
 * Container styling props (theme-aware) to mix into panel/container components
 * so consumers set chrome via props instead of hand-written utility classes.
 * Adds `width` to `StyleProps` and resolves to a className + optional inline
 * style (width can be a class or, for unitful values, an inline style).
 */
export type BoxStyleProps =
    & Define.Prop<'padding', Spacing, false>
    & Define.Prop<'margin', Spacing, false>
    & Define.Prop<'rounded', RadiusValue | boolean, false>
    & Define.Prop<'background', BackgroundColor, false>
    & Define.Prop<'width', SizeValue, false>
    & Define.Prop<'height', SizeValue, false>
    & Define.Prop<'class', string, false>;

/** Result of resolving container styling props. */
export type BoxStyleResult = { className: string; style?: Record<string, string> };

/**
 * Resolves the common container styling props to a className + optional inline
 * style. The returned className contains only the resolved prop classes; compose
 * it with the component's own base classes (e.g. `['card', box.className]`).
 */
export function resolveBoxStyle(props: {
    padding?: Spacing;
    margin?: Spacing;
    rounded?: RadiusValue | boolean;
    background?: BackgroundColor;
    width?: SizeValue;
    height?: SizeValue;
    minWidth?: SizeValue;
    minHeight?: SizeValue;
    maxWidth?: SizeValue;
    maxHeight?: SizeValue;
    class?: string;
}): BoxStyleResult {
    const classes: string[] = [];
    const style: Record<string, string> = {};

    classes.push(...resolveSpacing(props.padding, 'p'));
    classes.push(...resolveSpacing(props.margin, 'm'));

    const radiusClass = resolveRadius(props.rounded);
    if (radiusClass) classes.push(radiusClass);

    classes.push(...resolveBackground(props.background));

    const sizeProps: Array<[SizeValue | undefined, SizePrefix]> = [
        [props.width, 'w'],
        [props.height, 'h'],
        [props.minWidth, 'min-w'],
        [props.minHeight, 'min-h'],
        [props.maxWidth, 'max-w'],
        [props.maxHeight, 'max-h'],
    ];
    for (const [value, prefix] of sizeProps) {
        const result = resolveSize(value, prefix);
        if (result.class) classes.push(result.class);
        if (result.style) style[result.style.property] = result.style.value;
    }

    if (props.class) classes.push(props.class);

    return {
        className: classes.join(' '),
        style: Object.keys(style).length > 0 ? style : undefined,
    };
}

// ============================================================================
// Flex-specific utilities
// ============================================================================

export type FlexAlign = 'start' | 'center' | 'end' | 'stretch' | 'baseline';
export type FlexJustify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
export type FlexDirection = 'row' | 'col' | 'row-reverse' | 'col-reverse';

export const alignClasses: Record<FlexAlign, string> = {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
    stretch: 'items-stretch',
    baseline: 'items-baseline',
};

export const justifyClasses: Record<FlexJustify, string> = {
    start: 'justify-start',
    center: 'justify-center',
    end: 'justify-end',
    between: 'justify-between',
    around: 'justify-around',
    evenly: 'justify-evenly',
};

export const directionClasses: Record<FlexDirection, string> = {
    'row': 'flex-row',
    'col': 'flex-col',
    'row-reverse': 'flex-row-reverse',
    'col-reverse': 'flex-col-reverse',
};
