import { describe, it, expect } from 'vitest';
import { render } from 'sigx';
import { Text } from './Text';

describe('Text', () => {
    it.each(['strong', 'em', 'small'] as const)('renders as %s', tag => {
        const container = document.createElement('div');
        render(<Text as={tag} color="primary">a</Text>, container);
        expect(container.firstElementChild!.outerHTML).toBe(`<${tag} class="text-primary">a</${tag}>`);
    });
});
