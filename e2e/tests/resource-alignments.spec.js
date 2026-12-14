// Resource alignments: CreativeWorks whose educationalAlignment points at a competency, shown on the
// competency as "<type> (resource)" when its framework's configuration turns on that alignment type,
// or, for a framework without a configuration, for the types a new configuration turns on.
import { test, expect, unique, problems } from '../support/fixtures.js';
import { seedConfiguration, seedFramework } from '../support/configurations.js';

const nodeRow = (page, id) => page.locator(`li[id="${id}"] > .lode__hierarchy-item`);
const editor = (page) => page.locator('.lode__thing-editing.is-active');
const dialog = (page, title) => page.locator('.cass-editor___modal.is-active').filter({ has: page.locator('.modal-card-title', { hasText: title }) });
const propertyField = (scope, label) => scope.locator('.lode__Property').filter({
    has: scope.page().locator('label', { hasText: new RegExp(`^\\s*${label.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`)}\\*?\\s*$`) }),
});

/**
 * A resource owned by the logged-in user, aligned to competencyId with alignmentType, or, given
 * alignments ([{ competencyId, alignmentType }]), carrying one educationalAlignment per entry.
 * Returns its id.
 */
async function seedResource(page, { competencyId, alignmentType, alignments, name, url }) {
    alignments ??= [{ competencyId, alignmentType }];
    return await page.evaluate(async ({ alignments, name, url }) => {
        const c = new schema.CreativeWork();
        c.generateId(repo.selectedServer);
        c.name = name;
        c.url = url;
        const objects = alignments.map(({ competencyId, alignmentType }) => {
            const a = new schema.AlignmentObject();
            a.targetUrl = competencyId;
            a.alignmentType = alignmentType;
            return a;
        });
        c.educationalAlignment = objects.length === 1 ? objects[0] : objects;
        c.addOwner(EcIdentityManager.default.ids[0].ppk.toPk());
        await repo.saveTo(c);
        return c.shortId();
    }, { alignments, name, url });
}

/** The editor's searches for resources aligned to competencies, counted as the page sends them. */
function countAlignmentSearches(page) {
    const count = { searches: 0 };
    page.on('request', (r) => {
        if (/\/sky\/repo\/search/.test(r.url()) && (r.postData() ?? '').includes('educationalAlignment.targetUrl')) count.searches++;
    });
    return count;
}

/**
 * Makes this page's searches for configurations come back empty, so a framework without a
 * configuration gets the built-in profile even if the shared server has a default configuration.
 */
async function hideConfigurations(page) {
    await page.route(/\/sky\/repo\/search/, async (route) => {
        const query = /name="data"\r?\n\r?\n(.*)\r?\n/.exec(route.request().postData() ?? '')?.[1].trim();
        if (query !== '@type:Configuration') return route.fallback();
        await route.fulfill({ json: [] });
    });
}

/** A property in the editing panel's "Add property" chooser. */
const propertyButton = (page, label) => editor(page).locator('.property-button').filter({ has: page.getByText(label, { exact: true }) });

/** The values (resource names and URLs) in the editing panel's "<type> (resource)" field. */
const resourceValues = (page, label) => propertyField(editor(page), label).locator('textarea').evaluateAll((els) => els.map((e) => e.value));

async function closeEditor(page) {
    await editor(page).getByText('done', { exact: true }).click();
    await expect(editor(page)).toHaveCount(0);
}

async function openFramework(page, fw) {
    await expect.poll(() => page.evaluate(() => EcIdentityManager.default.ids.length)).toBeGreaterThan(0);
    await page.evaluate((id) => window.app.$router.push({ name: 'framework', params: { frameworkId: id } }), fw.id);
    await expect(page.locator('#framework_drag').getByText(fw.name).first()).toBeVisible({ timeout: 90_000 });
    await expect(page.locator('#framework .processing-list')).toHaveCount(0, { timeout: 90_000 });
}

async function editCompetency(page, id) {
    // A node renders its row only once it scrolls into view.
    await page.locator(`li[id="${id}"]`).scrollIntoViewIfNeeded();
    const row = nodeRow(page, id);
    await expect(row).toBeVisible();
    await row.hover();
    await row.locator('.edit-button').first().click();
    await expect(editor(page)).toContainText('Edit Competency');
}

test.describe('Resource alignments', () => {
    test('RES-01 remove a resource alignment from a competency @P1', async ({ app, page, account, console }) => {
        test.slow();
        await app.login(account);
        const configuration = await seedConfiguration(page, { name: unique('Resource config') });
        const fw = await seedFramework(page, { name: unique('Resources'), competencies: ['Taught'], configuration });
        const id = fw.competencies['Taught'];
        const url = 'https://example.com/e2e/lesson-' + Date.now();
        const resource = await seedResource(page, { competencyId: id, alignmentType: 'teaches', name: 'E2E lesson', url });
        await app.waitIndexed(`@type:CreativeWork AND educationalAlignment.targetUrl:"${id}"`);

        await openFramework(page, fw);
        await editCompetency(page, id);
        const teaches = propertyField(editor(page), 'teaches (resource)');
        // In the edit modal the resource's name and URL are in text boxes.
        await expect.poll(() => teaches.locator('textarea').evaluateAll((els) => els.map((e) => e.value))).toContain(url);
        await teaches.locator('.has-text-danger .fa-times').first().click();
        await dialog(page, 'Confirm Remove Property').getByRole('button', { name: 'Confirm Remove Property' }).click();

        // The resource itself is deleted, so the alignment does not come back.
        await expect.poll(async () => app.fetchObject(resource), { timeout: 20_000 }).toBeNull();
        await expect(teaches).toHaveCount(0);
        expect(problems(console)).toEqual([]);
    });

    // A resource aligned to several competencies shows on each, so removing it from one must not
    // delete it: only that competency's alignment goes, and the resource keeps the others.
    test('RES-04 removing a resource from one competency keeps its alignment to another @P1', async ({ app, page, account, console }) => {
        test.slow();
        await app.login(account);
        const configuration = await seedConfiguration(page, { name: unique('Resource config') });
        const fw = await seedFramework(page, { name: unique('Shared resource'), competencies: ['Removed from', 'Kept on'], configuration });
        const removedFrom = fw.competencies['Removed from'];
        const keptOn = fw.competencies['Kept on'];
        const url = 'https://example.com/e2e/shared-' + Date.now();
        const resource = await seedResource(page, {
            alignments: [{ competencyId: removedFrom, alignmentType: 'teaches' }, { competencyId: keptOn, alignmentType: 'teaches' }],
            name: 'E2E shared', url,
        });
        await app.waitIndexed(`@type:CreativeWork AND educationalAlignment.targetUrl:"${keptOn}"`);

        await openFramework(page, fw);
        await editCompetency(page, removedFrom);
        const teaches = propertyField(editor(page), 'teaches (resource)');
        await expect.poll(() => resourceValues(page, 'teaches (resource)')).toContain(url);
        await teaches.locator('.has-text-danger .fa-times').first().click();
        await dialog(page, 'Confirm Remove Property').getByRole('button', { name: 'Confirm Remove Property' }).click();

        // CaSS keeps the resource with only its other alignment.
        await expect.poll(async () => (await app.fetchObject(resource))?.educationalAlignment, { timeout: 20_000 })
            .toMatchObject({ targetUrl: keptOn, alignmentType: 'teaches' });
        await expect(teaches).toHaveCount(0);
        await closeEditor(page);
        await editCompetency(page, keptOn);
        await expect.poll(() => resourceValues(page, 'teaches (resource)')).toEqual(expect.arrayContaining(['E2E shared', url]));
        expect(problems(console)).toEqual([]);
    });

    // cass-editor#723: without a configuration the editor offered no resource alignments at all.
    test('RES-02 a framework without a configuration shows and adds resource alignments @P1', async ({ app, page, account, console }) => {
        test.slow();
        await app.login(account);
        await hideConfigurations(page);
        const fw = await app.seedFramework({ name: unique('No configuration'), competencies: ['Taught', 'Assessed'] });
        expect((await app.fetchObject(fw.id)).configuration).toBeUndefined();
        const taught = fw.competencies['Taught'];
        const assessed = fw.competencies['Assessed'];
        const url = 'https://example.com/e2e/lesson-' + Date.now();
        await seedResource(page, { competencyId: taught, alignmentType: 'teaches', name: 'E2E lesson', url });
        await app.waitIndexed(`@type:CreativeWork AND educationalAlignment.targetUrl:"${taught}"`);

        await openFramework(page, fw);
        await editCompetency(page, taught);
        await expect.poll(() => resourceValues(page, 'teaches (resource)')).toEqual(expect.arrayContaining(['E2E lesson', url]));
        await closeEditor(page);

        // Every type a new configuration turns on is offered; add an "assesses" resource.
        await editCompetency(page, assessed);
        await editor(page).locator('.button', { hasText: /^\s*add property\s*$/i }).click();
        for (const type of ['teaches', 'assesses', 'requires', 'desires']) {
            await expect(propertyButton(page, `${type} (resource)`)).toHaveCount(1);
        }
        await propertyButton(page, 'assesses (resource)').click();
        const field = editor(page).locator('.add-property-field');
        const quizUrl = 'https://example.com/e2e/quiz-' + Date.now();
        const box = (label) => field.locator('label').getByText(label, { exact: true }).locator('xpath=following-sibling::textarea');
        await box('Resource Name').fill('E2E quiz');
        await box('url').fill(quizUrl);
        await editor(page).getByText('save property', { exact: true }).click();

        // CaSS stores a resource aligned to the competency, and the editor lists it.
        const stored = () => page.evaluate(async (id) => (await repo.searchWithParams(`@type:CreativeWork AND educationalAlignment.targetUrl:"${id}"`, { size: 5 }))
            .map((c) => ({ name: c.name, url: c.url, alignmentType: c.educationalAlignment.alignmentType })), assessed);
        await expect.poll(stored, { timeout: 30_000 }).toEqual([{ name: 'E2E quiz', url: quizUrl, alignmentType: 'assesses' }]);
        await expect.poll(() => resourceValues(page, 'assesses (resource)'), { timeout: 30_000 }).toEqual(expect.arrayContaining(['E2E quiz', quizUrl]));
        expect(problems(console)).toEqual([]);
    });

    // Opening a framework searched for resources once per competency; the searches are now batched.
    test('RES-03 a framework with many competencies sends a bounded number of alignment searches @P1', async ({ app, page, account, console }) => {
        test.slow(); // seeds and renders 250 competencies
        const COUNT = 250;
        const BATCH = 100; // competencies per search (src/mixins/getLevelsAndRelations.js)
        await app.login(account);
        const configuration = await seedConfiguration(page, { name: unique('Resource config') });
        const names = Array.from({ length: COUNT }, (_, i) => `Many ${i + 1}`);
        const fw = await seedFramework(page, { name: unique('Many competencies'), competencies: names, configuration });
        const first = fw.competencies['Many 1'];
        const second = fw.competencies['Many 2'];
        const last = fw.competencies[`Many ${COUNT}`];
        const stamp = Date.now();
        const lessonUrl = `https://example.com/e2e/lesson-${stamp}`;
        const sharedUrl = `https://example.com/e2e/shared-${stamp}`;
        await seedResource(page, { competencyId: first, alignmentType: 'teaches', name: 'E2E lesson', url: lessonUrl });
        // One resource aligned to two competencies that fall in different batches, with different types.
        await seedResource(page, {
            alignments: [{ competencyId: second, alignmentType: 'assesses' }, { competencyId: last, alignmentType: 'requires' }],
            name: 'E2E shared', url: sharedUrl,
        });
        await app.waitIndexed(`@type:CreativeWork AND educationalAlignment.targetUrl:"${last}"`);

        const count = countAlignmentSearches(page);
        await openFramework(page, fw);
        await editCompetency(page, last);
        await expect.poll(() => resourceValues(page, 'requires (resource)')).toEqual(expect.arrayContaining(['E2E shared', sharedUrl]));
        // Each competency gets only its own alignment of the shared resource.
        await expect(propertyField(editor(page), 'assesses (resource)')).toHaveCount(0);
        await closeEditor(page);
        await editCompetency(page, second);
        await expect.poll(() => resourceValues(page, 'assesses (resource)')).toEqual(expect.arrayContaining(['E2E shared', sharedUrl]));
        await expect(propertyField(editor(page), 'requires (resource)')).toHaveCount(0);
        await closeEditor(page);
        await editCompetency(page, first);
        await expect.poll(() => resourceValues(page, 'teaches (resource)')).toEqual(expect.arrayContaining(['E2E lesson', lessonUrl]));

        test.info().annotations.push({ type: 'alignment searches', description: `${count.searches} for ${COUNT} competencies` });
        expect(count.searches).toBeGreaterThan(0);
        expect(count.searches).toBeLessThanOrEqual(Math.ceil(COUNT / BATCH));
        expect(problems(console)).toEqual([]);
    });
});
