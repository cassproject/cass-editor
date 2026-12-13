import {describe, it, expect} from 'vitest';
import {asnStatementFields, asnDocumentFields, asnNarrowsPairs, asnLanguageTag} from '@/utils/asn.js';

const uri = (value) => ({type: 'uri', value});
const literal = (value) => ({type: 'literal', value, lang: 'en-US'});
const ASN = 'http://purl.org/ASN/schema/core/';
const DCTERMS = 'http://purl.org/dc/terms/';
const TYPE = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type';

describe('asnStatementFields', () => {
    const statement = {
        [TYPE]: [uri(ASN + 'Statement')],
        [DCTERMS + 'isPartOf']: [uri('http://asn.example/D1')],
        'http://purl.org/gem/qualifiers/isChildOf': [uri('http://asn.example/S0')],
        [DCTERMS + 'description']: [literal('Knows the parts of a triple.')],
        [ASN + 'comment']: [literal('Subject, predicate and object.')],
        [ASN + 'statementNotation']: [literal('LD.1.2')],
        [ASN + 'statementLabel']: [literal('Competency')],
        [ASN + 'conceptKeyword']: [literal('RDF'), literal('Linked Data')],
        [DCTERMS + 'educationLevel']: [
            uri('http://purl.org/ASN/scheme/ASNEducationLevel/AdultEducation'),
            uri('http://purl.org/ASN/scheme/ASNEducationLevel/VocationalTraining')
        ],
        [DCTERMS + 'subject']: [uri('http://purl.org/ASN/scheme/ASNTopic/technology')],
        [DCTERMS + 'language']: [uri('http://id.loc.gov/vocabulary/iso639-2/eng')],
        [ASN + 'authorityStatus']: [uri('http://purl.org/ASN/scheme/ASNAuthorityStatus/Original')],
        'http://example.org/other': [literal('kept')]
    };

    it('maps ASN fields to the CaSS (CTDL-ASN) properties and keeps the rest', () => {
        expect(asnStatementFields(statement)).toEqual({
            'name': 'Knows the parts of a triple.',
            'description': 'Subject, predicate and object.',
            'ceasn:codedNotation': 'LD.1.2',
            'ceasn:competencyLabel': 'Competency',
            'schema:keywords': ['RDF', 'Linked Data'],
            'ceasn:educationLevelType': [
                'http://purl.org/ASN/scheme/ASNEducationLevel/AdultEducation',
                'http://purl.org/ASN/scheme/ASNEducationLevel/VocationalTraining'
            ],
            'dcterms:subject': 'http://purl.org/ASN/scheme/ASNTopic/technology',
            'schema:inLanguage': 'en',
            'asn:authorityStatus': 'http://purl.org/ASN/scheme/ASNAuthorityStatus/Original',
            'http://example.org/other': 'kept'
        });
    });

    it('does not repeat the statement text as the description', () => {
        const fields = asnStatementFields({[DCTERMS + 'description']: [literal('Only text')]});
        expect(fields).toEqual({name: 'Only text'});
    });

    it('uses a title as the name, the text as the description and keeps the comment', () => {
        const fields = asnStatementFields({
            'http://purl.org/dc/elements/1.1/title': [literal('Title')],
            [DCTERMS + 'description']: [literal('Text')],
            [ASN + 'comment']: [literal('Comment')]
        });
        expect(fields).toEqual({'name': 'Title', 'description': 'Text', 'asn:comment': 'Comment'});
    });
});

describe('asnDocumentFields', () => {
    it('maps the standard document', () => {
        expect(asnDocumentFields({
            [TYPE]: [uri(ASN + 'StandardDocument')],
            'http://purl.org/dc/elements/1.1/title': [literal('Framework')],
            [DCTERMS + 'description']: [literal('About it')],
            'http://purl.org/dc/elements/1.1/publisher': [literal('Publisher')],
            'http://www.loc.gov/loc.terms/relators/aut': [literal('Author')],
            [ASN + 'publicationStatus']: [uri('http://purl.org/ASN/scheme/ASNPublicationStatus/Published')],
            [ASN + 'jurisdiction']: [uri('http://purl.org/ASN/scheme/ASNJurisdiction/DCMI')],
            [DCTERMS + 'dateCopyright']: [literal('2016')],
            'http://purl.org/gem/qualifiers/hasChild': [uri('http://asn.example/S1')]
        })).toEqual({
            'name': 'Framework',
            'description': 'About it',
            'ceasn:publisherName': 'Publisher',
            'schema:author': 'Author',
            'ceasn:publicationStatusType': 'https://credreg.net/ctdlasn/vocabs/publicationStatus/Published',
            'asn:jurisdiction': 'http://purl.org/ASN/scheme/ASNJurisdiction/DCMI',
            'schema:copyrightYear': '2016'
        });
    });

    it('keeps an unknown publication status under the ASN term', () => {
        expect(asnDocumentFields({[ASN + 'publicationStatus']: [uri('http://example.org/Status')]}))
            .toEqual({'asn:publicationStatus': 'http://example.org/Status'});
    });
});

describe('asnNarrowsPairs', () => {
    it('lists child-parent pairs between statements once', () => {
        const hasChild = (...ids) => ({'http://purl.org/gem/qualifiers/hasChild': ids.map(uri)});
        const statements = {
            'http://asn.example/P': hasChild('http://asn.example/C1', 'http://asn.example/C2', 'http://asn.example/C1'),
            'http://asn.example/C1': {},
            'http://asn.example/C2': hasChild('http://asn.example/missing')
        };
        expect(asnNarrowsPairs(statements)).toEqual([
            ['http://asn.example/C1', 'http://asn.example/P'],
            ['http://asn.example/C2', 'http://asn.example/P']
        ]);
    });
});

describe('asnLanguageTag', () => {
    it('turns ISO 639-2 URIs into language tags', () => {
        expect(asnLanguageTag('http://id.loc.gov/vocabulary/iso639-2/eng')).toBe('en');
        expect(asnLanguageTag('http://id.loc.gov/vocabulary/iso639-2/fre')).toBe('fr');
        expect(asnLanguageTag('es')).toBe('es');
    });
});
