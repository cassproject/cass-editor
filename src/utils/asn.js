// cass-editor#716: maps ASN (Achievement Standards Network) RDF/JSON onto the properties CaSS
// stores, so an ASN import keeps more than the name, description and id.
//
// ASN JSON is RDF/JSON: { subjectUri: { predicateUri: [{ type, value, lang?, datatype? }] } }.
// A StandardDocument becomes a framework and its Statements become competencies. Where CTDL-ASN
// (the successor of ASN) has a matching term, the value is stored under the name CaSS uses for it
// (see schema.cassproject.org/0.4/jsonld1.1/ceasn2cassTerms), so the CTDL-ASN profile shows it and
// the CTDL-ASN export publishes it. Other ASN properties are kept under their own terms.

const RDF_TYPE = "http://www.w3.org/1999/02/22-rdf-syntax-ns#type";
const ASN = "http://purl.org/ASN/schema/core/";
const DC = "http://purl.org/dc/elements/1.1/";
const DCTERMS = "http://purl.org/dc/terms/";
const GEMQ = "http://purl.org/gem/qualifiers/";
const LOC_RELATORS = "http://www.loc.gov/loc.terms/relators/"; // NOSONAR: a namespace IRI, never fetched

const TITLE = DC + "title";
const DESCRIPTION = DCTERMS + "description";
const COMMENT = ASN + "comment";
const HAS_CHILD = GEMQ + "hasChild";

// Represented by the framework's competency and relation lists instead.
const STRUCTURE = new Set([RDF_TYPE, HAS_CHILD, GEMQ + "isChildOf", DCTERMS + "isPartOf"]);

// Prefixes of the CaSS 0.4 JSON-LD context, used to name properties that are kept as they are.
const PREFIXES = {
    "asn": ASN,
    "dc": DC,
    "dcterms": DCTERMS,
    "skos": "http://www.w3.org/2004/02/skos/core#",
    "schema": "http://schema.org/",
    "ceasn": "https://purl.org/ctdlasn/terms/",
    "ceterms": "https://purl.org/ctdl/terms/"
};

const PUBLICATION_STATUS = {
    "http://purl.org/ASN/scheme/ASNPublicationStatus/Draft": "https://credreg.net/ctdlasn/vocabs/publicationStatus/Draft",
    "http://purl.org/ASN/scheme/ASNPublicationStatus/Published": "https://credreg.net/ctdlasn/vocabs/publicationStatus/Published",
    "http://purl.org/ASN/scheme/ASNPublicationStatus/Deprecated": "https://credreg.net/ctdlasn/vocabs/publicationStatus/Deprecated"
};

/**
 * An ASN language (an ISO 639-2 URI such as http://id.loc.gov/vocabulary/iso639-2/eng) as the
 * language tag the editor uses (en).
 */
export function asnLanguageTag(value) {
    // The last non-empty path segment, so a trailing slash does not matter.
    const code = String(value).split("/").filter((part) => part !== "").pop() ?? "";
    try {
        return Intl.getCanonicalLocales(code)[0];
    } catch {
        return code;
    }
}

// ASN term -> [CaSS property, value conversion].
const MAPPED = {
    [ASN + "statementNotation"]: ["ceasn:codedNotation"],
    [ASN + "altStatementNotation"]: ["ceasn:altCodedNotation"],
    [ASN + "statementLabel"]: ["ceasn:competencyLabel"],
    [ASN + "listID"]: ["ceasn:listID"],
    [ASN + "conceptKeyword"]: ["schema:keywords"],
    [ASN + "conceptTerm"]: ["ceasn:conceptTerm"],
    [ASN + "publicationStatus"]: ["ceasn:publicationStatusType", (v) => PUBLICATION_STATUS[v]],
    [DCTERMS + "educationLevel"]: ["ceasn:educationLevelType"],
    [DCTERMS + "language"]: ["schema:inLanguage", asnLanguageTag],
    [DC + "publisher"]: ["ceasn:publisherName"],
    [LOC_RELATORS + "aut"]: ["schema:author"],
    [DCTERMS + "rightsHolder"]: ["schema:copyrightHolder"],
    [DCTERMS + "license"]: ["schema:license"],
    [DCTERMS + "rights"]: ["dc:rights"],
    [DCTERMS + "dateCopyright"]: ["schema:copyrightYear"],
    [DCTERMS + "valid"]: ["schema:validFrom"],
    [DCTERMS + "source"]: ["dc:source"],
    [DCTERMS + "created"]: ["ceasn:dateCreated"],
    [DCTERMS + "modified"]: ["ceasn:dateModified"]
};

/** The name CaSS stores an ASN property under when it has no CTDL-ASN equivalent. */
function compactIri(iri) {
    for (const prefix in PREFIXES) {
        const ns = PREFIXES[prefix];
        if (iri.startsWith(ns) && iri.length > ns.length) {
            return prefix + ":" + iri.substring(ns.length);
        }
    }
    return iri;
}

/** The plain values of an RDF/JSON property, without empty ones. */
function valuesOf(node, iri) {
    const values = node?.[iri];
    if (!Array.isArray(values)) return [];
    return values.map((v) => v != null && typeof v === "object" ? v.value : v)
        .filter((v) => v != null && String(v).trim() !== "")
        .map(String);
}

/** Adds values to fields[key]: one value as a string, several as an array. */
function put(fields, key, values) {
    const all = [].concat(fields[key] ?? [], values);
    const unique = all.filter((v, i) => all.indexOf(v) === i);
    if (unique.length === 0) return;
    fields[key] = unique.length === 1 ? unique[0] : unique;
}

/** Maps every property of node except those in skip. */
function otherFields(node, skip) {
    const fields = {};
    for (const iri in node) {
        if (STRUCTURE.has(iri) || skip.includes(iri)) continue;
        const values = valuesOf(node, iri);
        const mapping = MAPPED[iri];
        if (mapping) {
            const [key, convert] = mapping;
            const converted = convert ? values.map((v) => convert(v)) : values;
            // A value the conversion does not know is kept under the ASN term.
            put(fields, key, converted.filter((v) => v != null));
            put(fields, compactIri(iri), values.filter((v, i) => converted[i] == null));
        } else {
            put(fields, compactIri(iri), values);
        }
    }
    return fields;
}

/**
 * The CaSS properties of a competency for an ASN Statement: name (the title, or else the statement
 * text), description (the comment, or the text when a title named it) and the other ASN fields.
 */
export function asnStatementFields(statement) {
    const title = valuesOf(statement, TITLE)[0];
    const text = valuesOf(statement, DESCRIPTION)[0];
    const comments = valuesOf(statement, COMMENT);
    const fields = {};
    const name = title ?? text;
    if (name != null) fields.name = name;
    const handled = [TITLE, DESCRIPTION, COMMENT];
    if (title != null && text != null) {
        fields.description = text;
        // The comment has no field left: keep it under its ASN term.
        put(fields, "asn:comment", comments);
    } else if (comments.length > 0) {
        fields.description = comments.length === 1 ? comments[0] : comments;
    }
    return Object.assign(fields, otherFields(statement, handled));
}

/** The CaSS properties of a framework for an ASN StandardDocument. */
export function asnDocumentFields(document) {
    const fields = {};
    const name = valuesOf(document, TITLE)[0];
    const description = valuesOf(document, DESCRIPTION)[0];
    if (name != null) fields.name = name;
    if (description != null) fields.description = description;
    return Object.assign(fields, otherFields(document, [TITLE, DESCRIPTION]));
}

/**
 * The narrows relations of an ASN document as [child, parent] id pairs: one for each Statement
 * that is the child of another Statement. Children of the document itself are top-level
 * competencies. normalizeId is applied to child ids, as it was to the keys of statements.
 */
export function asnNarrowsPairs(statements, normalizeId = (id) => id) {
    const pairs = [];
    const seen = new Set();
    for (const parent in statements) {
        for (const value of valuesOf(statements[parent], HAS_CHILD)) {
            const child = normalizeId(value);
            const key = child + " " + parent;
            if (statements[child] == null || seen.has(key)) continue;
            seen.add(key);
            pairs.push([child, parent]);
        }
    }
    return pairs;
}
