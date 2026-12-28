// TEST-CASES.md §13 Users & groups (GRP-01 … GRP-04).
import { test, expect, unique, problems } from '../support/fixtures.js';
import { App } from '../support/app.js';
import { publicKeyOf } from '../support/assertions.js';
import { fetchStored, openSeededFramework, openShareModal, shareWith, waitForRoles } from '../support/sharing.js';
import { listRows, openFilterAndSort, row, search, seedFramework, toggleOption, token, waitIndexedCount } from '../support/frameworks-list.js';

const editor = (page) => page.locator('#user-groups');
// Its accessible name also holds the icon's "+"; the label itself is the button's text.
const createGroupButton = (page) => editor(page).locator('button', { hasText: 'create new group' });
const groupInList = (page, name) => editor(page).locator('.cass-left-panel a.panel-block', { hasText: name });
const actions = (page) => editor(page).locator('.cass-group--actions');
const saveButton = (page) => actions(page).locator('button[title="Save group"]');
const discardButton = (page) => actions(page).locator('button[title="Cancel group changes"]');
const nameHeading = (page) => editor(page).locator('h3.subtitle').first();
const lengthWarning = (page) => editor(page).getByText('Group name length max is 60 characters', { exact: false });
// The group's members table (not the hidden "add members" modal's table of candidates).
const memberRow = (page, name) => editor(page).locator('.pt-3 > .table-container tbody tr', { hasText: name });

/**
 * The "Groups" link in the side navigation. Matched on its whole text: hasText alone also matches
 * the welcome page's "user/groups page" link, which points to #/users too.
 */
function groupsNavLink(page) {
    return page.locator('#app a[href*="#/users"]', { hasText: /^\s*Groups\s*$/ });
}

/**
 * Logs in and opens the groups page from the side navigation ("Groups").
 * APP BUG (e2e/FINDINGS.md): loading #/users directly as a logged-in user can land on the welcome
 * page: App.vue's currentRoute watcher pushes '/' when the route is /users and isLoggedIn is still
 * false, which it is while the person record loads. Not reproducible on demand (a direct load
 * worked in every isolated attempt, even with a slowed /ping), so no known-bug test; this goes
 * through the side navigation instead.
 */
async function openGroups(app, page, account) {
    await app.login(account);
    // "Groups" only appears once the editor has found the user's person record, and the editor
    // treats the user as logged in (for #/users) only from then on.
    const groupsLink = groupsNavLink(page);
    await expect(groupsLink).toBeVisible({ timeout: 60_000 });
    await expect(async () => {
        await groupsLink.click();
        await expect(page).toHaveURL(/#\/users/, { timeout: 5_000 });
    }).toPass({ timeout: 60_000 });
    await groupsReady(page);
}

/** Waits until the group editor has loaded people and groups (its busy modal is gone). */
async function groupsReady(page) {
    await expect(editor(page)).toBeVisible({ timeout: 60_000 });
    await expect(page.locator('.modal.is-active', { hasText: 'Processing Request' })).toHaveCount(0, { timeout: 60_000 });
}

/** Opens the name editor and types a new name (the editor only notices key presses). */
async function typeGroupName(page, name) {
    const input = editor(page).locator('.field', { hasText: 'Group Name' }).locator('input');
    if (!(await input.isVisible())) await editor(page).locator('.users-edit-icon').click();
    await expect(input).toBeVisible();
    await input.fill('');
    await input.pressSequentially(name, { delay: 0 });
    return input;
}

/** Adds people to the open group through the "+ member" modal. role: 'member' or 'manager'. */
async function addMember(page, name, role = 'member') {
    await actions(page).locator('[title="Add group members"]').click();
    const modal = page.locator('.modal.is-active', { hasText: 'Add members to' });
    await expect(modal).toBeVisible();
    await modal.getByPlaceholder('search for person...').fill(name);
    const row = modal.locator('tbody tr', { hasText: name });
    await row.locator(`input[title="Add as ${role}"]`).check();
    await modal.locator('[title="Apply new members"]').click();
    await expect(modal).toHaveCount(0);
    await expect(memberRow(page, name)).toContainText(role);
}

/** Removes a person from the open group (unsaved). */
async function removeMember(page, name) {
    await memberRow(page, name).locator('[title="Remove member"]').click();
    await expect(memberRow(page, name)).toHaveCount(0);
}

/** Creates a group through the editor (logged-in page on #/users) and returns its stored id. */
async function createGroup(page, name, { members = [] } = {}) {
    await createGroupButton(page).click();
    await expect(nameHeading(page)).toHaveText('New User Group');
    await typeGroupName(page, name);
    await editor(page).getByRole('button', { name: 'done editing' }).click();
    for (const member of members) await addMember(page, member);
    await saveButton(page).click();
    await groupsReady(page); // The save reloads people and groups; wait for it to finish.
    await expect(groupInList(page, name)).toBeVisible({ timeout: 60_000 });
    await expect(saveButton(page)).toHaveCount(0);
    return await groupId(page, name);
}

/** The id of the (unique) group with this name, once CaSS search finds it. */
async function groupId(page, name) {
    let id = null;
    await expect.poll(async () => {
        id = await page.evaluate(async (name) => {
            const groups = await EcOrganization.search(window.repo, `"${name}"`, null, null, { size: 20 });
            return groups.find((g) => g.getName() === name)?.shortId() ?? null;
        }, name);
        return id;
    }, { timeout: 30_000 }).not.toBeNull();
    return id;
}

/** The stored group, decrypted as the logged-in user: { name, description, employee, owner, reader }. */
async function readGroup(page, id) {
    return await page.evaluate(async (id) => {
        const groups = await EcOrganization.search(window.repo, `@id:"${id}"`, null, null, { size: 5 });
        const g = groups.find((x) => x.shortId() === id);
        if (!g) return null;
        return { name: g.getName(), description: g.getDescription(), employee: g.employee || [], owner: g.owner || [], reader: g.reader || [] };
    }, id);
}

/** The id of a person record (what group.employee lists), by the person's unique name. */
async function personId(page, name) {
    return await page.evaluate(async (name) => {
        const people = await EcPerson.search(window.repo, `"${name}"`, null, null, { size: 20 });
        return people.find((p) => p.getName() === name)?.shortId() ?? null;
    }, name);
}

/** The group's keys (private keys, PEM), oldest first, as the page's user can decrypt them; [] if none. */
async function groupKeys(page, id) {
    return await page.evaluate(async (id) => {
        const caching = EcRepository.caching;
        EcRepository.caching = false;
        try {
            const group = await EcOrganization.get(id);
            return (await group.getOrgKeys()).map((k) => k.toPem());
        } catch {
            return [];
        } finally {
            EcRepository.caching = caching;
        }
    }, id);
}

/**
 * Saves a framework as the holder of one key (a private key, PEM) and nobody else: creates it
 * (owned by that key) when id is null, else renames it. Returns the id, or the server's error.
 * A single save (put), as the editor saves a framework.
 */
async function saveFrameworkAs(page, keyPem, id, name) {
    return await page.evaluate(async ({ keyPem, id, name }) => {
        const eim = new EcIdentityManager();
        const identity = new EcIdentity();
        identity.ppk = EcPpk.fromPem(keyPem);
        eim.addIdentity(identity);
        const caching = EcRepository.caching;
        EcRepository.caching = false;
        try {
            let f;
            if (id) {
                f = await EcFramework.get(id);
            } else {
                f = new EcFramework();
                f.generateId(repo.selectedServer);
                f.addOwner(identity.ppk.toPk());
            }
            f.setName(name);
            await repo.saveTo(f, null, null, eim);
            return f.shortId();
        } catch (e) {
            return `error: ${e?.message ?? e}`;
        } finally {
            EcRepository.caching = caching;
        }
    }, { keyPem, id, name });
}

/** The stored framework's name, read straight from CaSS. */
async function storedName(page, id) {
    return await page.evaluate(async (id) => (await (await fetch(id, { cache: 'no-store', headers: { Accept: 'application/json' } })).json()).name, id);
}

/** The rekey request CaSS stores for an old key (PEM private key): { rekeyPk, owner }, or null. */
async function rekeyRequestFor(page, oldKeyPem) {
    return await page.evaluate(async (pem) => {
        const request = new EcRekeyRequest();
        request.generateRekeyRequestId(repo.selectedServer, EcPpk.fromPem(pem).toPk());
        const res = await fetch(request.shortId(), { cache: 'no-store', headers: { Accept: 'application/json' } });
        return res.ok ? await res.json() : null;
    }, oldKeyPem);
}

const publicPem = (page, privatePem) => page.evaluate((pem) => EcPpk.fromPem(pem).toPk().toPem(), privatePem);

test.describe('Users & groups', () => {
    test('GRP-01 create group @P1', async ({ app, page, account, console }) => {
        // Logged out: no "Groups" in the side navigation, and #/users redirects to the welcome page
        // (App.vue currentRoute watcher).
        await app.becomeAnonymous('/users');
        await expect(groupsNavLink(page)).toHaveCount(0);
        await expect(page).not.toHaveURL(/#\/users/, { timeout: 60_000 });

        // Logged in: create, name and save.
        await openGroups(app, page, account);
        await expect(createGroupButton(page)).toHaveText('create new group');
        await expect(createGroupButton(page)).toBeEnabled();
        const name = unique('Group create');
        const id = await createGroup(page, name);
        await expect(nameHeading(page)).toHaveText(name);
        await expect(memberRow(page, account.name)).toContainText('manager');

        const me = await app.publicKey();
        const stored = await readGroup(page, id);
        expect(stored).toMatchObject({ name, description: 'New group of users' });
        expect(stored.owner).toContain(me);
        expect(stored.employee).toContain(await personId(page, account.name));

        // It is still listed after a reload.
        await openGroups(app, page, account);
        await expect(groupInList(page, name)).toBeVisible();
        expect(problems(console)).toEqual([]);
    });

    test('GRP-01 creating a group does not block the page, and works without native key generation @P1', async ({ app, page, account }) => {
        await openGroups(app, page, account);
        await page.evaluate(() => {
            EcPpk.generateKey = () => { throw new Error('generateKey blocks the page'); };
            // An http:// page has no crypto.subtle, so the key is made in web workers (public/forge/prime.worker.js).
            // Hidden only while forge picks how to make the key: the rest of the page still signs with it.
            const generateKeyAsync = EcPpk.generateKeyAsync;
            EcPpk.generateKeyAsync = (...args) => {
                Object.defineProperty(crypto, 'subtle', { value: undefined, configurable: true });
                try {
                    return generateKeyAsync.apply(EcPpk, args);
                } finally {
                    delete crypto.subtle;
                }
            };
            const RealWorker = Worker;
            window.keyWorkers = 0;
            window.Worker = class extends RealWorker {
                constructor(url, options) {
                    super(url, options);
                    if (String(url).includes('prime.worker')) window.keyWorkers++;
                }
            };
        });
        await createGroupButton(page).click();
        await expect(nameHeading(page)).toHaveText('New User Group', { timeout: 90_000 });
        expect(await page.evaluate(() => window.keyWorkers)).toBeGreaterThan(0);
    });

    test('GRP-01 a key that never arrives ends in a message, and creating can be tried again @P1', async ({ app, page, account }) => {
        await openGroups(app, page, account);
        await page.evaluate(() => {
            const realGenerate = EcPpk.generateKeyAsync;
            const realSetTimeout = window.setTimeout;
            window.setTimeout = (callback, ms, ...args) => realSetTimeout(callback, ms === 120000 ? 500 : ms, ...args);
            EcPpk.generateKeyAsync = () => new Promise(() => {});
            window.restoreKeys = () => {
                EcPpk.generateKeyAsync = realGenerate;
                window.setTimeout = realSetTimeout;
            };
        });
        await createGroupButton(page).click();
        await expect(page.getByRole('alert')).toContainText('The group could not be created');
        await page.evaluate(() => window.restoreKeys());
        await createGroupButton(page).click();
        await expect(nameHeading(page)).toHaveText('New User Group');
        await expect(page.getByRole('alert')).toHaveCount(0);
    });

    test.describe('GRP-02 edit group', () => {
        test('name length limit @P1', async ({ app, page, account }) => {
            await openGroups(app, page, account);
            const name = unique('Group length');
            await createGroup(page, name);

            await typeGroupName(page, 'x'.repeat(61));
            const done = editor(page).getByRole('button', { name: 'done editing' });
            await expect(lengthWarning(page)).toBeVisible();
            await expect(done).toHaveJSProperty('tagName', 'BUTTON');
            await expect(done).toBeDisabled();
            // Exactly 60 is allowed.
            await typeGroupName(page, 'y'.repeat(60));
            await expect(lengthWarning(page)).toHaveCount(0);
            await expect(done).toBeEnabled();
            await done.click();
            await expect(nameHeading(page)).toHaveText('y'.repeat(60));
            // Discard restores the saved name.
            await discardButton(page).click();
            await expect(nameHeading(page)).toHaveText(name);
        });

        test('save and discard buttons @P1', async ({ app, page, account }) => {
            await openGroups(app, page, account);
            const name = unique('Group buttons');
            const id = await createGroup(page, name);

            // Unchanged: no save / discard.
            await expect(saveButton(page)).toHaveCount(0);
            await expect(discardButton(page)).toHaveCount(0);

            // A change shows them as enabled native buttons.
            const renamed = unique('Group renamed');
            await typeGroupName(page, renamed);
            await expect(saveButton(page)).toHaveJSProperty('tagName', 'BUTTON');
            await expect(discardButton(page)).toHaveJSProperty('tagName', 'BUTTON');
            await expect(saveButton(page)).toBeEnabled();
            await expect(discardButton(page)).toBeEnabled();

            // Discard throws the change away.
            await discardButton(page).click();
            await expect(nameHeading(page)).toHaveText(name);
            await expect(saveButton(page)).toHaveCount(0);
            expect((await readGroup(page, id)).name).toBe(name);

            // Save keeps it.
            await typeGroupName(page, renamed);
            await editor(page).getByRole('button', { name: 'done editing' }).click();
            await saveButton(page).click();
            await expect(saveButton(page)).toHaveCount(0, { timeout: 60_000 });
            await groupsReady(page); // The save reloads people and groups; wait for it to finish.
            await expect(nameHeading(page)).toHaveText(renamed);
            await expect(groupInList(page, renamed)).toBeVisible();
            await expect.poll(async () => (await readGroup(page, id))?.name).toBe(renamed);
        });

        test('add and remove members @P1', async ({ app, page, browser, account, otherAccount, console }) => {
            // Three group saves (each reloads all people and groups) and a login in another context.
            test.slow();
            const otherPk = await publicKeyOf(browser, otherAccount);
            await openGroups(app, page, account);
            const name = unique('Group members');
            const id = await createGroup(page, name);
            const otherId = await personId(page, otherAccount.name);

            await addMember(page, otherAccount.name);
            await expect(saveButton(page)).toBeEnabled();
            await saveButton(page).click();
            await expect(saveButton(page)).toHaveCount(0, { timeout: 60_000 });
            await groupsReady(page); // The save reloads people and groups; wait for it to finish.
            await expect(memberRow(page, otherAccount.name)).toContainText('member');
            await expect.poll(async () => (await readGroup(page, id))?.employee).toContain(otherId);
            let stored = await readGroup(page, id);
            expect(stored.reader).toContain(otherPk);
            expect(stored.owner).not.toContain(otherPk);

            // Remove, then discard: the member comes back.
            await removeMember(page, otherAccount.name);
            await discardButton(page).click();
            await expect(memberRow(page, otherAccount.name)).toContainText('member');

            // Remove and save.
            await removeMember(page, otherAccount.name);
            await saveButton(page).click();
            await expect(saveButton(page)).toHaveCount(0, { timeout: 60_000 });
            await groupsReady(page); // The save reloads people and groups; wait for it to finish.
            await expect.poll(async () => (await readGroup(page, id))?.employee ?? [], { timeout: 60_000 }).not.toContain(otherId);
            stored = await readGroup(page, id);
            expect(stored.reader).not.toContain(otherPk);
            // A fresh load of the groups page no longer lists them.
            await openGroups(app, page, account);
            await groupInList(page, name).locator('span').first().click();
            await expect(nameHeading(page)).toHaveText(name);
            await expect(memberRow(page, otherAccount.name)).toHaveCount(0);
            expect(problems(console)).toEqual([]);
        });

        test('removing a member rekeys the group @P1', async ({ app, page, browser, account, otherAccount, console }) => {
            // Issue #741: a removed member keeps any group key they had, so removing members saves the
            // group with a new key (EcOrganization.rekeyAndSave) and a rekey request, which makes CaSS
            // treat the old key as the new one: the old key alone no longer passes for the group.
            test.slow();
            await openGroups(app, page, account);
            const name = unique('Group rekey');
            const id = await createGroup(page, name, { members: [otherAccount.name] });
            const [oldKey, ...more] = await groupKeys(page, id);
            expect(more).toEqual([]);

            const context = await browser.newContext();
            try {
                const page2 = await context.newPage();
                const app2 = new App(page2);
                await app2.login(otherAccount, '/frameworks');
                // A member can read the group's key, and with it change what the group owns.
                expect(await groupKeys(page2, id)).toEqual([oldKey]);
                const fwId = await saveFrameworkAs(page2, oldKey, null, unique('Group owned'));
                expect(fwId).toMatch(/^http/);
                const memberName = unique('Renamed by a member');
                expect(await saveFrameworkAs(page2, oldKey, fwId, memberName)).toBe(fwId);
                expect(await storedName(page, fwId)).toBe(memberName);

                // Remove them and save.
                await removeMember(page, otherAccount.name);
                await saveButton(page).click();
                await expect(saveButton(page)).toHaveCount(0, { timeout: 60_000 });
                await groupsReady(page);

                // The group has a new current key; the old one is kept for reading older data.
                await expect.poll(async () => (await groupKeys(page, id)).length, { timeout: 60_000 }).toBe(2);
                const [kept, newKey] = await groupKeys(page, id);
                expect(kept).toBe(oldKey);
                expect(newKey).not.toBe(oldKey);
                // CaSS stores the rekey request: the old key forwards to the new one.
                const request = await rekeyRequestFor(page, oldKey);
                expect(request).toMatchObject({ rekeyPk: await publicPem(page, oldKey), owner: [await publicPem(page, newKey)] });

                // The removed member, logged in again, gets no group key...
                await app2.login(otherAccount, '/frameworks');
                await expect.poll(() => groupKeys(page2, id)).toEqual([]);
                // ...and the old key they kept no longer changes what the group owns.
                expect(await saveFrameworkAs(page2, oldKey, fwId, unique('Renamed by a removed member'))).toMatch(/Only an owner of an object may change it/);
                expect(await storedName(page, fwId)).toBe(memberName);
                // The group, with its new key, still can.
                const groupName = unique('Renamed by the group');
                expect(await saveFrameworkAs(page, newKey, fwId, groupName)).toBe(fwId);
                expect(await storedName(page, fwId)).toBe(groupName);
            } finally {
                await context.close();
            }
            expect(problems(console)).toEqual([]);
        });
    });

    test('GRP-03 group permissions on content @P2', async ({ app, page, browser, account, otherAccount, console }) => {
        // A group save, a share with the group and a second user whose group keys load after login.
        test.slow();
        await openGroups(app, page, account);
        const groupName = unique('Group share');
        await createGroup(page, groupName, { members: [otherAccount.name] });

        // Share a framework with the group (Edit/Share).
        const competency = unique('Group competency');
        const fw = await app.seedFramework({ name: unique('Group framework'), competencies: [competency] });
        await openSeededFramework(app, page, fw.id, competency);
        const modal = await openShareModal(page);
        await waitForRoles(modal, { [account.name]: 'admin' });
        await shareWith(modal, groupName, 'admin');
        await waitForRoles(modal, { [groupName]: 'admin' });
        const groupPk = await page.evaluate(async (name) => {
            const groups = await EcOrganization.search(window.repo, `"${name}"`, null, null, { size: 20 });
            const g = groups.find((x) => x.getName() === name);
            return (await g.getCurrentOrgKey()).toPk().toPem();
        }, groupName);
        await expect.poll(async () => (await fetchStored(page, fw.id)).owner).toContain(groupPk);
        expect(problems(console)).toEqual([]);

        // A group member (not an owner themselves) can edit it.
        const context = await browser.newContext();
        try {
            const page2 = await context.newPage();
            const app2 = new App(page2);
            const route = `/framework/${encodeURIComponent(fw.id)}`;
            await app2.login(otherAccount, '/frameworks');
            const otherPk = await app2.publicKey();
            expect((await fetchStored(page, fw.id)).owner).not.toContain(otherPk);
            // The member's group keys are added after login; open the framework inside the editor
            // (see openAs in sharing.spec.js) until it is editable.
            await expect(async () => {
                await app2.go('/frameworks');
                await app2.go(route);
                await expect(page2.getByText(competency).first()).toBeVisible({ timeout: 20_000 });
                await expect(page2.getByText(/^\s*add new\s*$/i).first()).toBeVisible({ timeout: 20_000 });
            }).toPass({ timeout: 90_000 });
            await expect(page2.locator('.fa-edit').first()).toBeVisible();
        } finally {
            await context.close();
        }
    });

    // cass-editor#811: the frameworks of a group the user belongs to can be told from the rest.
    test('GRP-04 my groups\' frameworks show under "Owned by me" and when searching by the group\'s name @P2', async ({ app, page, account, console }) => {
        // A group save, then two framework list loads.
        test.slow();
        await openGroups(app, page, account);
        const t = token('grpfw');
        const groupWord = token('grpname');
        const groupName = `Group ${groupWord} ${t}`;
        await createGroup(page, groupName);

        // A framework owned only by the group (not by the user), and one owned by someone else.
        const { groupPem, id, name } = await page.evaluate(async ({ groupName, name }) => {
            const groups = await EcOrganization.search(window.repo, `"${groupName}"`, null, null, { size: 20 });
            const ppk = await groups.find((g) => g.getName() === groupName).getCurrentOrgKey();
            const eim = new EcIdentityManager();
            const identity = new EcIdentity();
            identity.ppk = ppk;
            eim.addIdentity(identity);
            const f = new EcFramework();
            f.generateId(repo.selectedServer);
            f.setName(name);
            f.addOwner(ppk.toPk());
            await repo.multiput([f], null, null, eim);
            return { groupPem: ppk.toPk().toPem(), id: f.shortId(), name };
        }, { groupName, name: `GRP-04 group's ${t}` });
        const theirs = await seedFramework(page, { name: `GRP-04 theirs ${t}`, foreign: true });
        // A person whose name also matches t (and who owns nothing), so that searching owner names
        // for t finds both a person and the group.
        await page.evaluate(async (personName) => {
            const ppk = EcPpk.generateKey();
            const eim = new EcIdentityManager();
            const identity = new EcIdentity();
            identity.ppk = ppk;
            eim.addIdentity(identity);
            const person = new EcPerson();
            person.assignId(repo.selectedServer, ppk.toPk().fingerprint());
            person.addOwner(ppk.toPk());
            person.name = personName;
            await repo.multiput([person], null, null, eim);
        }, `Person ${t}`);
        await waitIndexedCount(page, `@type:Framework AND ${t}`, 2);
        await waitIndexedCount(page, `@type:Person AND ${t}`, 1);
        expect((await fetchStored(page, id)).owner).toEqual([groupPem]);

        // The editor adds the keys of the user's groups to the user's identities after login.
        await app.open('/frameworks');
        await expect.poll(() => page.evaluate((pem) => EcIdentityManager.default.ids.some((i) => i.ppk.toPk().toPem() === pem), groupPem), { timeout: 60_000 }).toBe(true);
        await search(page, t);
        await expect(listRows(page)).toHaveCount(2);

        // Owned by me: the group's framework, not the other one.
        const panel = await openFilterAndSort(page);
        await toggleOption(panel, 'ownedByMe');
        await expect(page.locator('#ownedByMe')).toBeChecked();
        await expect(row(page, theirs.name)).toHaveCount(0);
        await expect(row(page, name)).toBeVisible();
        await expect(listRows(page)).toHaveCount(1);
        await toggleOption(panel, 'ownedByMe');
        await expect(listRows(page)).toHaveCount(2);

        // Search applied to "Owner name" only: a word of the group's name finds its framework...
        await toggleOption(panel, 'ownerName');
        await expect(page.locator('#ownerName')).toBeChecked();
        await search(page, groupWord);
        await expect(row(page, name)).toBeVisible();
        await expect(listRows(page)).toHaveCount(1);
        // ...and so does a word that also matches a person's name. (List.vue joins the people's and
        // the groups' owner clauses without " OR "; CaSS's query_string defaults to OR, so it works.)
        await search(page, t);
        await expect(row(page, name)).toBeVisible();
        await expect(row(page, theirs.name)).toHaveCount(0);
        await expect(listRows(page)).toHaveCount(1);
        expect(problems(console)).toEqual([]);
    });
});
