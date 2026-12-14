// Which properties each detail level (primary / secondary / tertiary) of the framework editor
// shows, worked out from a profile the same way Thing.vue and ThingEditing.vue pick them.

export const DETAIL_LEVELS = ['primary', 'secondary', 'tertiary'];

const LABEL = 'http://www.w3.org/2000/01/rdf-schema#label';

// Keys of a profile that configure it rather than name a property (Thing.vue skipConfigProperties).
const PROFILE_SETTINGS = new Set([
    'alwaysProperties', 'headings', 'primaryProperties', 'secondaryProperties', 'tertiaryProperties',
    'relationshipsHeading', 'relationshipsPriority'
]);

// Shown at the primary level when a profile lists no primary properties (Thing.vue alwaysProperties).
const DEFAULT_PRIMARY = [
    'http://schema.org/name', 'http://schema.org/description', 'http://purl.org/dc/terms/title',
    'http://purl.org/dc/terms/description', 'http://www.w3.org/2004/02/skos/core#prefLabel',
    'http://www.w3.org/2004/02/skos/core#definition'
];

/** The label a property is displayed with (Property.vue displayLabel). */
export function propertyLabel(property, key) {
    const label = property ? property[LABEL] : null;
    if (Array.isArray(label) && label.length > 0) {
        const first = label[0];
        if (first && typeof first === 'object') return first['@value'];
        if (first != null) return String(first);
    } else if (label && typeof label === 'object' && label['@value'] != null) {
        return label['@value'];
    } else if (label != null && typeof label !== 'object') {
        return String(label);
    }
    // Make something up from the property name.
    return String(key).split('/').pop()
        .replace(/([A-Z]+)/g, (m) => ' ' + m)
        .toLowerCase().trim()
        .replace(/(^| )(\w)/g, (x) => x.toUpperCase());
}

/** Whether the editor can show this profile property at all (Thing.vue getPropertiesFromProfile). */
function isShown(profile, key, {conceptMode, ceasn}) {
    const property = profile[key];
    if (!property || typeof property !== 'object' || Array.isArray(property)) return false;
    if (conceptMode && (key === 'http://www.w3.org/2004/02/skos/core#broader' || key === 'http://www.w3.org/2004/02/skos/core#narrower')) {
        return false;
    }
    if (property.valuesIndexed) {
        // Hierarchy relations are shown as the tree, not as properties.
        if (ceasn && (key === 'hasChild' || key === 'isChildOf')) return false;
        if (!ceasn && (key === 'narrows' || key === 'broadens')) return false;
    }
    return true;
}

/** Every property of a profile, in profile order. */
function allProperties(profile) {
    return Object.keys(profile).filter((key) => !PROFILE_SETTINGS.has(key));
}

/**
 * The properties each detail level adds to the one below it, as display labels:
 * { primary: [...], secondary: [...], tertiary: [...] }. Each level also shows everything the
 * levels below it show. Returns null without a profile.
 *
 * options.conceptMode / options.ceasn: the editor's concept scheme and CTDL-ASN modes, which hide
 * some relations.
 */
export function propertiesByDetailLevel(profile, options = {}) {
    if (!profile || typeof profile !== 'object') return null;
    const lists = {
        primary: profile.alwaysProperties || profile.primaryProperties || DEFAULT_PRIMARY,
        // Without a list, a level shows every property of the profile.
        secondary: profile.secondaryProperties || allProperties(profile),
        tertiary: profile.tertiaryProperties || allProperties(profile)
    };
    const seen = new Set();
    const result = {};
    for (const level of DETAIL_LEVELS) {
        const labels = [];
        for (const key of lists[level] || []) {
            if (seen.has(key) || !isShown(profile, key, options)) continue;
            seen.add(key);
            const label = propertyLabel(profile[key], key);
            if (!labels.includes(label)) labels.push(label);
        }
        result[level] = labels;
    }
    return result;
}
