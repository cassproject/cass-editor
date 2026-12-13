// Resource alignments: CreativeWorks whose educationalAlignment points at a competency, shown on the
// competency as "<type> (resource)" when its framework's configuration turns on that alignment type.
import { test, expect, unique, problems } from '../support/fixtures.js';
import { seedConfiguration, seedFramework } from '../support/configurations.js';

const nodeRow = (page, id) => page.locator(`li[id="${id}"] > .lode__hierarchy-item`);
const editor = (page) => page.locator('.lode__thing-editing.is-active');
const dialog = (page, title) => page.locator('.cass-editor___modal.is-active').filter({ has: page.locator('.modal-card-title', { hasText: title }) });
const propertyField = (scope, label) => scope.locator('.lode__Property').filter({
    has: scope.page().locator('label', { hasText: new RegExp(`^\\s*${label.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`)}\\*?\\s*$`) }),
});

/** A resource owned by the logged-in user, aligned to competencyId with alignmentType. Returns its id. */
async function seedResource(page, { competencyId, alignmentType, name, url }) {
    return await page.evaluate(async ({ competencyId, alignmentType, name, url }) => {
        const c = new schema.CreativeWork();
        c.generateId(repo.selectedServer);
        c.name = name;
        c.url = url;
        c.educationalAlignment = new schema.AlignmentObject();
        c.educationalAlignment.targetUrl = competencyId;
        c.educationalAlignment.alignmentType = alignmentType;
        c.addOwner(EcIdentityManager.default.ids[0].ppk.toPk());
        await repo.saveTo(c);
        return c.shortId();
    }, { competencyId, alignmentType, name, url });
}

async function openFramework(page, fw) {
    await expect.poll(() => page.evaluate(() => EcIdentityManager.default.ids.length)).toBeGreaterThan(0);
    await page.evaluate((id) => window.app.$router.push({ name: 'framework', params: { frameworkId: id } }), fw.id);
    await expect(page.locator('#framework_drag').getByText(fw.name).first()).toBeVisible({ timeout: 90_000 });
    await expect(page.locator('#framework .processing-list')).toHaveCount(0, { timeout: 90_000 });
}

async function editCompetency(page, id) {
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
});
