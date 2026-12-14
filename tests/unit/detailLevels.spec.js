import {describe, it, expect} from 'vitest';
import {propertiesByDetailLevel, propertyLabel} from '@/utils/detailLevels.js';

const LABEL = 'http://www.w3.org/2000/01/rdf-schema#label';
const prop = (label) => ({[LABEL]: [{'@language': 'en', '@value': label}]});

describe('propertiesByDetailLevel', () => {
    it('lists the labels each level adds, once', () => {
        const profile = {
            'http://schema.org/name': prop('Name'),
            'http://schema.org/description': prop('Description'),
            '@id': prop('URL'),
            'requires': {...prop('Requires'), valuesIndexed: () => ({})},
            'narrows': {...prop('Narrows'), valuesIndexed: () => ({})},
            primaryProperties: ['http://schema.org/name', 'http://schema.org/description'],
            secondaryProperties: ['http://schema.org/name', '@id', 'missing'],
            tertiaryProperties: ['requires', 'narrows'],
            headings: []
        };
        expect(propertiesByDetailLevel(profile)).toEqual({
            primary: ['Name', 'Description'],
            secondary: ['URL'],
            tertiary: ['Requires']
        });
        // CTDL-ASN mode shows narrows as a property.
        expect(propertiesByDetailLevel(profile, {ceasn: true}).tertiary).toEqual(['Requires', 'Narrows']);
    });

    it('uses alwaysProperties for the first level, as Thing does', () => {
        const profile = {
            a: prop('A'), b: prop('B'), c: prop('C'),
            alwaysProperties: ['a'], primaryProperties: ['a', 'b'], secondaryProperties: ['c'], tertiaryProperties: []
        };
        expect(propertiesByDetailLevel(profile)).toEqual({primary: ['A'], secondary: ['C'], tertiary: []});
    });

    it('shows every remaining property at a level without a list', () => {
        const profile = {
            'http://schema.org/name': prop('Name'), b: prop('B'), c: prop('C'), headings: ['x']
        };
        expect(propertiesByDetailLevel(profile)).toEqual({primary: ['Name'], secondary: ['B', 'C'], tertiary: []});
    });

    it('returns null without a profile', () => {
        expect(propertiesByDetailLevel(null)).toBeNull();
    });
});

describe('propertyLabel', () => {
    it('reads string, object and array labels, or makes one from the key', () => {
        expect(propertyLabel({[LABEL]: 'Plain'}, 'x')).toBe('Plain');
        expect(propertyLabel({[LABEL]: {'@value': 'Object'}}, 'x')).toBe('Object');
        expect(propertyLabel(prop('Array'), 'x')).toBe('Array');
        expect(propertyLabel({}, 'https://purl.org/ctdl/terms/codedNotation')).toBe('Coded Notation');
    });
});
