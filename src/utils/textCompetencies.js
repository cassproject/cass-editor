// Helpers for competencies written as indented text (the Paste Text import's format).

/**
 * Parses indented text into new competencies and the "narrows" relations between them, with the
 * parser the Paste Text import uses (cassproject's TabStructuredImport): each line is a competency,
 * and a line indented (by spaces or tabs) further than a line above it goes under the nearest such
 * line. Lines with the same name are one competency. Blank lines are ignored, and names are stored
 * without their indentation. Ids are made under serverUrl the way TabStructuredImport makes them.
 *
 * Resolves to {competencies, relations, topLevel}: topLevel are the competencies no line is above.
 */
export async function parseIndentedText(text, serverUrl, repo) {
    const lines = (text || '').split(/\r\n|\r|\n/).filter((line) => line.trim() !== '');
    let result = {competencies: [], relations: []};
    if (lines.length > 0) {
        await TabStructuredImport.importCompetencies(
            lines.join('\n'),
            serverUrl,
            null,
            (competencies, relations) => {
                result = {competencies, relations};
            },
            null,
            null,
            repo,
            false);
    }
    for (const c of result.competencies) {
        const name = c.getName();
        if (typeof name === 'string' && name !== name.trim()) {
            c.setName(name.trim());
        }
    }
    const children = new Set(result.relations.map((r) => r.source));
    result.topLevel = result.competencies.filter((c) => !children.has(c.shortId()));
    return result;
}

/**
 * Appends ids to the framework's node and edge lists (creating them if needed). Returns the lists
 * as they were, for restoreFrameworkLists.
 */
export function appendToFrameworkLists(framework, nodeProperty, edgeProperty, nodeIds, edgeIds) {
    const before = {nodes: framework[nodeProperty]?.slice() ?? null, edges: framework[edgeProperty]?.slice() ?? null};
    framework[nodeProperty] = Array.isArray(framework[nodeProperty]) ? framework[nodeProperty] : [];
    framework[edgeProperty] = Array.isArray(framework[edgeProperty]) ? framework[edgeProperty] : [];
    framework[nodeProperty].push(...nodeIds);
    framework[edgeProperty].push(...edgeIds);
    return before;
}

/** Puts back the node and edge lists appendToFrameworkLists returned. */
export function restoreFrameworkLists(framework, nodeProperty, edgeProperty, before) {
    framework[nodeProperty] = before.nodes || [];
    framework[edgeProperty] = before.edges || [];
}

/** Sets a property of the framework (a plain helper, so the component does not write its prop). */
export function setFrameworkValue(framework, key, value) {
    framework[key] = value;
}
