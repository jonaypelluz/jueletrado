/**
 * @jest-environment node
 */
import { serializeJsonLd } from '@config/JsonLd';

describe('serializeJsonLd', () => {
    it('escapes < so a value cannot close the script tag, and still parses back to the same data', () => {
        const data = { a: '</script><b>' };

        const json = serializeJsonLd(data);

        expect(json).not.toContain('<');
        expect(JSON.parse(json)).toEqual(data);
    });
});
