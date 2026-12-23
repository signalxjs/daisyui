import { component, type Define } from 'sigx';

// ============================================
// Mask Types
// ============================================

/**
 * Shapes daisyUI 5 removed. They have no CSS, so the content stays uncut.
 *
 * @deprecated A square needs no mask: give the content the same width and
 * height. For a parallelogram use a `clip-path` of your own.
 */
export type RemovedMaskShape = 'square' | 'parallelogram' | 'parallelogram-2' | 'parallelogram-3' | 'parallelogram-4';

export type MaskShape =
    | 'squircle'
    | 'heart'
    | 'hexagon'
    | 'hexagon-2'
    | 'decagon'
    | 'pentagon'
    | 'diamond'
    | 'circle'
    | 'star'
    | 'star-2'
    | 'triangle'
    | 'triangle-2'
    | 'triangle-3'
    | 'triangle-4'
    | RemovedMaskShape;

export type MaskProps = 
    & Define.Prop<'shape', MaskShape>
    & Define.Prop<'class', string, false>
    & Define.Slot<'default'>;

const maskShapeClasses: Record<MaskShape, string> = {
    squircle: 'mask-squircle',
    heart: 'mask-heart',
    hexagon: 'mask-hexagon',
    'hexagon-2': 'mask-hexagon-2',
    decagon: 'mask-decagon',
    pentagon: 'mask-pentagon',
    diamond: 'mask-diamond',
    square: 'mask-square',
    circle: 'mask-circle',
    parallelogram: 'mask-parallelogram',
    'parallelogram-2': 'mask-parallelogram-2',
    'parallelogram-3': 'mask-parallelogram-3',
    'parallelogram-4': 'mask-parallelogram-4',
    star: 'mask-star',
    'star-2': 'mask-star-2',
    triangle: 'mask-triangle',
    'triangle-2': 'mask-triangle-2',
    'triangle-3': 'mask-triangle-3',
    'triangle-4': 'mask-triangle-4',
};

// ============================================
// Mask Component
// ============================================

/**
 * Mask component for cropping content to various shapes.
 * Uses CSS clip-path for smooth, scalable shape masking.
 * 
 * @example
 * ```tsx
 * <Mask shape="hexagon">
 *   <img src="/profile.jpg" alt="Profile" />
 * </Mask>
 * 
 * <Mask shape="heart">
 *   <div class="bg-primary w-20 h-20" />
 * </Mask>
 * 
 * <Mask shape="star">
 *   <img src="/award.png" />
 * </Mask>
 * ```
 */
export const Mask = component<MaskProps>(({ props, slots }) => {
    const getClasses = () => {
        const classes = ['mask'];
        if (props.shape) classes.push(maskShapeClasses[props.shape]);
        if (props.class) classes.push(props.class);
        return classes.join(' ');
    };

    return () => (
        <div class={getClasses()}>
            {slots.default?.()}
        </div>
    );
});
